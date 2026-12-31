import { healthSchema } from '@unblock/contracts/common/health';
import supertest from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createTestDependencies } from '@/testing/create-test-dependencies';
import { testEnv } from '@/testing/test-env';

import { buildApp } from './app.ts';
import type { AppDependencies } from './dependencies.ts';
import type { Env } from './env.ts';

let dependencies: AppDependencies;

beforeAll(async () => {
  dependencies = await createTestDependencies();
});

afterAll(async () => {
  await dependencies.closeDatabase();
});

function createClient(nodeEnv: Env['NODE_ENV'] = 'test') {
  const app = buildApp(dependencies, { ...testEnv, NODE_ENV: nodeEnv });

  return supertest(app);
}

describe('buildApp', () => {
  it('answers /health with the contract shape and no rate limit', async () => {
    const response = await createClient().get('/health');

    expect(response.status).toBe(200);
    expect(healthSchema.parse(response.body).status).toBe('ok');
    expect(response.headers).not.toHaveProperty('ratelimit');
  });

  it('answers 404 with the problem shape to an unknown route, under the default rate limit', async () => {
    const response = await createClient().get('/api/unknown');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      status: 404,
      code: 'route.not_found',
      requestId: response.headers['x-request-id'],
    });
    expect(response.headers['ratelimit-policy']).toContain('q=1200; w=60');
  });

  it('limits the account endpoints per address and email', async () => {
    const client = createClient();
    const askForReset = async (email: string) => {
      const response = await client.post('/api/auth/email-otp/request-password-reset').send({ email });

      return response.status;
    };

    for (let attempt = 1; attempt <= 10; attempt += 1) {
      expect(await askForReset('ana@example.com')).toBe(200);
    }

    expect(await askForReset('ANA@example.com')).toBe(429);
    expect(await askForReset('luis@example.com')).toBe(200);
  });

  it('sends security headers and does not name the framework', async () => {
    const response = await createClient().get('/health');

    expect(response.headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(response.headers).toHaveProperty('strict-transport-security');
    expect(response.headers).toHaveProperty('x-content-type-options', 'nosniff');
    expect(response.headers).not.toHaveProperty('x-powered-by');
  });

  it('serves the API reference in development', async () => {
    const client = createClient('development');

    const documentResponse = await client.get('/openapi.json');
    const referenceResponse = await client.get('/docs');

    expect(documentResponse.body).toMatchObject({
      openapi: '3.1.0',
      paths: { '/health': { get: { tags: ['app'] } } },
    });
    expect(referenceResponse.status).toBe(200);
    expect(referenceResponse.headers['content-security-policy']).toContain('https://cdn.jsdelivr.net');
  });

  it.each(['/openapi.json', '/docs'])('does not serve %s in production', async (path) => {
    const response = await createClient('production').get(path);

    expect(response.status).toBe(404);
  });
});
