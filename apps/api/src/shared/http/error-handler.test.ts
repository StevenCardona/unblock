import supertest from 'supertest';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { createRouteTestApp } from '@/testing/create-route-test-app';

import { access } from './access.ts';
import { defineRoute } from './define-route.ts';

function createFailingApp() {
  return createRouteTestApp((router) => {
    defineRoute(router, {
      method: 'post',
      path: '/api/failure',
      summary: 'Test route that always fails',
      tags: ['test'],
      access: access.public(),
      rateLimit: 'none',
      request: { body: z.object({ text: z.string() }) },
      responses: { 204: null },
      handler() {
        throw new Error('select * from users failed');
      },
    });
  });
}

describe('errorHandler', () => {
  it('hides the detail of an unexpected error', async () => {
    const response = await supertest(createFailingApp()).post('/api/failure').send({ text: 'hi' });

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      status: 500,
      code: 'server.unexpected',
      requestId: response.headers['x-request-id'],
    });
  });

  it('answers 400 to malformed JSON', async () => {
    const response = await supertest(createFailingApp())
      .post('/api/failure')
      .set('content-type', 'application/json')
      .send('{"text":');

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ status: 400, code: 'request.invalid' });
  });

  it('answers 413 to a body over 256 KB', async () => {
    const response = await supertest(createFailingApp())
      .post('/api/failure')
      .send({ text: 'a'.repeat(257 * 1024) });

    expect(response.status).toBe(413);
    expect(response.body).toMatchObject({ status: 413, code: 'request.too_large' });
  });
});
