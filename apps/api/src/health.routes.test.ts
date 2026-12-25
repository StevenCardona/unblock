import supertest from 'supertest';
import { expect, it } from 'vitest';

import { createRouteTestApp } from '@/testing/create-route-test-app';
import { createTestDependencies } from '@/testing/create-test-dependencies';

import { createHealthRouter } from './health.routes.ts';

it('answers 200 while the database answers and 503 once it does not', async () => {
  const dependencies = await createTestDependencies();
  const app = createRouteTestApp((router) => {
    router.use(createHealthRouter(dependencies, '1.2.3'));
  });

  const healthyResponse = await supertest(app).get('/health');
  await dependencies.closeDatabase();
  const unreachableResponse = await supertest(app).get('/health');

  expect(healthyResponse.status).toBe(200);
  expect(healthyResponse.body).toEqual({ status: 'ok', version: '1.2.3' });
  expect(unreachableResponse.status).toBe(503);
  expect(unreachableResponse.body).toMatchObject({ status: 503, code: 'server.unavailable' });
});
