import { defaultAvatarConfig } from '@unblock/contracts/avatar/avatar';
import type { Express } from 'express';
import supertest from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { buildApp } from '@/app';
import { createTestDependencies, type TestDependencies } from '@/testing/create-test-dependencies';
import { createTestSession } from '@/testing/create-test-session';
import { testEnv } from '@/testing/test-env';

let dependencies: TestDependencies;
let app: Express;
let browser: Awaited<ReturnType<typeof createTestSession>>;

beforeAll(async () => {
  dependencies = await createTestDependencies();
  app = buildApp(dependencies, testEnv);
  browser = await createTestSession(app, dependencies.emailSender, 'ana@example.com');
});

afterAll(async () => {
  await dependencies.closeDatabase();
});

describe('/api/me/avatar', () => {
  it.each(['get', 'put'] as const)('answers 401 without a session to %s', async (method) => {
    const response = await supertest(app)[method]('/api/me/avatar').send({ config: defaultAvatarConfig });

    expect(response.status).toBe(401);
  });

  it('gives the default character until the learner saves one', async () => {
    const response = await browser.get('/api/me/avatar').expect(200);

    expect(response.body).toEqual({ config: defaultAvatarConfig });
  });

  it('keeps the last character, only for its learner', async () => {
    const otherBrowser = await createTestSession(app, dependencies.emailSender, 'luis@example.com');
    const config = { ...defaultAvatarConfig, hairStyle: 'short', glasses: 'round' };

    await browser.put('/api/me/avatar').send({ config: defaultAvatarConfig }).expect(200);
    await browser.put('/api/me/avatar').send({ config }).expect(200);

    expect((await browser.get('/api/me/avatar')).body).toEqual({ config });
    expect((await otherBrowser.get('/api/me/avatar')).body).toEqual({ config: defaultAvatarConfig });
  });

  it.each([
    ['an unknown option', { ...defaultAvatarConfig, hairStyle: 'mohawk' }],
    ['an unknown piece', { ...defaultAvatarConfig, wings: 'big' }],
    ['a missing piece', { hairStyle: 'short' }],
  ])('refuses %s', async (_case, config) => {
    const response = await browser.put('/api/me/avatar').send({ config });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ code: 'request.invalid' });
  });
});
