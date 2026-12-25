import { DrizzleQueryError } from 'drizzle-orm';
import { DatabaseError } from 'pg';
import supertest from 'supertest';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { createLogger } from '@/shared/logger';
import { createRouteTestApp } from '@/testing/create-route-test-app';

import { access } from './access.ts';
import { defineRoute } from './define-route.ts';

function createLoggedApp() {
  const logLines: string[] = [];
  const logger = createLogger('info', { write: (line) => logLines.push(line) });
  const app = createRouteTestApp((router) => {
    defineRoute(router, {
      method: 'post',
      path: '/api/notes/:noteName',
      summary: 'Test route',
      tags: ['test'],
      access: access.public(),
      rateLimit: 'none',
      request: { body: z.object({ text: z.string() }) },
      responses: { 204: null },
      handler: () => ({ status: 204 }),
    });
  }, logger);

  return { app, logLines };
}

describe('createRequestLogger', () => {
  it('writes one JSON line with the request id and the route pattern, and nothing the person sent', async () => {
    const { app, logLines } = createLoggedApp();

    const response = await supertest(app)
      .post('/api/notes/private-name?email=private-email')
      .set('cookie', 'session=private-cookie')
      .set('authorization', 'Bearer private-token')
      .send({ text: 'private-text' });

    expect(logLines).toHaveLength(1);
    expect(logLines[0]).not.toContain('private-');
    expect(JSON.parse(logLines[0] ?? '')).toMatchObject({
      requestId: response.headers['x-request-id'],
      method: 'POST',
      route: '/api/notes/:noteName',
      status: 204,
    });
  });

  it('does not log the body of malformed JSON', async () => {
    const { app, logLines } = createLoggedApp();

    await supertest(app).post('/api/notes/1').set('content-type', 'application/json').send('{"text":"private-text"');

    expect(logLines).toHaveLength(1);
    expect(logLines[0]).not.toContain('private-');
  });

  it('logs a failed query without the values it carried', async () => {
    const logLines: string[] = [];
    const logger = createLogger('info', { write: (line) => logLines.push(line) });
    const databaseError = new DatabaseError('invalid value "private-email"', 100, 'error');
    Object.assign(databaseError, {
      code: '23505',
      constraint: 'user_email_unique',
      detail: 'Key (email)=(private-email)',
    });
    const app = createRouteTestApp((router) => {
      router.get('/api/users', () => {
        throw new DrizzleQueryError('insert into "user" values ($1)', ['private-email'], databaseError);
      });
    }, logger);

    await supertest(app).get('/api/users');

    expect(logLines.join('')).not.toContain('private-');
    expect(JSON.parse(logLines[0] ?? '')).toMatchObject({
      err: {
        type: 'DatabaseError',
        code: '23505',
        constraint: 'user_email_unique',
        query: 'insert into "user" values ($1)',
      },
    });
  });

  it('keeps a request id that is a UUID and replaces any other', async () => {
    const { app } = createLoggedApp();
    const receivedId = '0198f2a4-7c1e-7b52-9d57-2f1f5f7b6a10';

    const keptResponse = await supertest(app).post('/api/notes/1').set('x-request-id', receivedId).send({ text: 'hi' });
    const replacedResponse = await supertest(app)
      .post('/api/notes/1')
      .set('x-request-id', 'free text')
      .send({ text: 'hi' });

    expect(keptResponse.headers['x-request-id']).toBe(receivedId);
    expect(z.uuid().safeParse(replacedResponse.headers['x-request-id']).success).toBe(true);
  });
});
