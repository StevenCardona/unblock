import supertest from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { createRouteTestApp } from '@/testing/create-route-test-app';

import { access } from './access.ts';
import { defineRoute } from './define-route.ts';
import { createRateLimiter } from './rate-limit-policies.ts';

const noteSchema = z.object({ noteId: z.uuid(), text: z.string(), status: z.enum(['draft', 'sent']) });
type Note = z.infer<typeof noteSchema>;

const noteId = '0198f2a4-7c1e-7b52-9d57-2f1f5f7b6a10';

describe('defineRoute', () => {
  it('passes the parsed params, query and body to the handler', async () => {
    const app = createRouteTestApp((router) => {
      defineRoute(router, {
        method: 'post',
        path: '/api/notes/:noteId',
        summary: 'Test route',
        tags: ['test'],
        access: access.public(),
        rateLimit: 'none',
        request: {
          params: z.object({ noteId: z.uuid() }),
          query: z.object({ copies: z.coerce.number().int() }),
          body: z.object({ text: z.string().trim() }),
        },
        responses: { 201: noteSchema },
        handler({ params, query, body }) {
          const note: Note = { noteId: params.noteId, text: body.text.repeat(query.copies), status: 'draft' };

          return { status: 201, body: note };
        },
      });
    });

    const response = await supertest(app).post(`/api/notes/${noteId}?copies=2`).send({ text: ' hi ' });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ noteId, text: 'hihi', status: 'draft' });
  });

  it('answers 400 with the path of every invalid field and does not call the handler', async () => {
    const handler = vi.fn(() => ({ status: 204 as const }));
    const app = createRouteTestApp((router) => {
      defineRoute(router, {
        method: 'post',
        path: '/api/notes/:noteId',
        summary: 'Test route',
        tags: ['test'],
        access: access.public(),
        rateLimit: 'none',
        request: {
          params: z.object({ noteId: z.uuid() }),
          body: z.object({ author: z.object({ name: z.string().max(3) }) }),
        },
        responses: { 204: null },
        handler,
      });
    });

    const response = await supertest(app)
      .post('/api/notes/not-a-uuid')
      .send({ author: { name: 'too long' } });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      status: 400,
      code: 'request.invalid',
      fields: [
        { path: 'noteId', code: 'invalid_format' },
        { path: 'author.name', code: 'too_big' },
      ],
      requestId: response.headers['x-request-id'],
    });
    expect(handler).not.toHaveBeenCalled();
  });

  it.each([
    { level: 'session', routeAccess: access.session() },
    { level: 'admin', routeAccess: access.admin(['super_admin']) },
  ])('answers 401 on a route with $level access before validating the input', async ({ routeAccess }) => {
    const app = createRouteTestApp((router) => {
      defineRoute(router, {
        method: 'post',
        path: '/api/notes',
        summary: 'Test route',
        tags: ['test'],
        access: routeAccess,
        rateLimit: 'none',
        request: { body: noteSchema },
        responses: { 204: null },
        handler: () => ({ status: 204 }),
      });
    });

    const response = await supertest(app).post('/api/notes').send({});

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ status: 401, code: 'auth.unauthenticated' });
  });

  it.each([
    { role: 'super_admin', status: 204 },
    { role: 'analyst', status: 403 },
  ] as const)('answers $status to a $role on a route for super admins', async ({ role, status }) => {
    const app = createRouteTestApp(
      (router) => {
        defineRoute(router, {
          method: 'get',
          path: '/api/admin/notes',
          summary: 'Test route',
          tags: ['test'],
          access: access.admin(['super_admin']),
          rateLimit: 'none',
          responses: { 204: null },
          handler: () => ({ status: 204 }),
        });
      },
      undefined,
      undefined,
      () => Promise.resolve({ userId: 'user-1', role, sessionId: 'session-1' }),
    );

    const response = await supertest(app).get('/api/admin/notes');

    expect(response.status).toBe(status);
    expect(response.body).toMatchObject(status === 403 ? { code: 'auth.forbidden' } : {});
  });

  it('counts the limit per user when there is a session', async () => {
    const app = createRouteTestApp(
      (router) => {
        defineRoute(router, {
          method: 'get',
          path: '/api/notes',
          summary: 'Test route',
          tags: ['test'],
          access: access.session(),
          rateLimit: createRateLimiter({ limit: () => Promise.resolve(1), windowSeconds: 60 }),
          responses: { 204: null },
          handler: () => ({ status: 204 }),
        });
      },
      undefined,
      (request) => Promise.resolve({ userId: request.get('x-user') ?? '', role: 'user', sessionId: 'session-1' }),
    );
    const readAs = async (userId: string) => {
      const response = await supertest(app).get('/api/notes').set('x-user', userId);

      return response.status;
    };

    expect(await readAs('ana')).toBe(204);
    expect(await readAs('luis')).toBe(204);
    expect(await readAs('ana')).toBe(429);
  });

  it('removes response fields the contract does not declare', async () => {
    const storedNote = { noteId, text: 'hi', status: 'sent' as const, internalCost: 42 };
    const app = createRouteTestApp((router) => {
      defineRoute(router, {
        method: 'get',
        path: '/api/notes',
        summary: 'Test route',
        tags: ['test'],
        access: access.public(),
        rateLimit: 'none',
        responses: { 200: noteSchema },
        handler: () => ({ status: 200, body: storedNote }),
      });
    });

    const response = await supertest(app).get('/api/notes');

    expect(response.body).toEqual({ noteId, text: 'hi', status: 'sent' });
  });

  it('answers 500 when the handler breaks the response contract', async () => {
    const app = createRouteTestApp((router) => {
      defineRoute(router, {
        method: 'get',
        path: '/api/notes',
        summary: 'Test route',
        tags: ['test'],
        access: access.public(),
        rateLimit: 'none',
        responses: { 200: z.object({ noteId: z.uuid() }) },
        handler: () => ({ status: 200, body: { noteId: 'not-a-uuid' } }),
      });
    });

    const response = await supertest(app).get('/api/notes');

    expect(response.status).toBe(500);
    expect(response.body).toMatchObject({ code: 'server.unexpected' });
  });

  it('answers 429 with Retry-After once the limit is reached', async () => {
    const app = createRouteTestApp((router) => {
      defineRoute(router, {
        method: 'get',
        path: '/api/notes',
        summary: 'Test route',
        tags: ['test'],
        access: access.public(),
        rateLimit: createRateLimiter({ limit: () => Promise.resolve(1), windowSeconds: 60 }),
        responses: { 204: null },
        handler: () => ({ status: 204 }),
      });
    });
    const client = supertest(app);

    const allowedResponse = await client.get('/api/notes');
    const limitedResponse = await client.get('/api/notes');

    expect(allowedResponse.status).toBe(204);
    expect(limitedResponse.status).toBe(429);
    expect(limitedResponse.body).toMatchObject({ status: 429, code: 'request.rate_limited' });
    expect(Number(limitedResponse.headers['retry-after'])).toBeGreaterThan(0);
  });
});
