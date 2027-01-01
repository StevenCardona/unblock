import { entitlementsSchema } from '@unblock/contracts/entitlements/entitlement';
import type { Express } from 'express';
import supertest from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { buildApp } from '@/app';
import { createTestDependencies, type TestDependencies } from '@/testing/create-test-dependencies';
import { createTestSession } from '@/testing/create-test-session';
import { testEnv } from '@/testing/test-env';

let dependencies: TestDependencies;
let app: Express;

beforeAll(async () => {
  dependencies = await createTestDependencies();
  app = buildApp(dependencies, testEnv);
});

afterAll(async () => {
  await dependencies.closeDatabase();
});

describe('GET /api/me/entitlements', () => {
  it('answers 401 without a session', async () => {
    const response = await supertest(app).get('/api/me/entitlements');

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ code: 'auth.unauthenticated' });
  });

  it('includes every feature of the MVP in the free plan (KB 12 §4)', async () => {
    const browser = await createTestSession(app, dependencies.emailSender, 'ana@example.com');

    const response = await browser.get('/api/me/entitlements');

    const tomorrow = '2026-01-16T05:00:00.000Z';
    const nextMonth = '2026-02-01T05:00:00.000Z';
    expect(response.status).toBe(200);
    expect(entitlementsSchema.parse(response.body)).toEqual([
      { feature: 'daily_stages', type: 'quota', enabled: true, limit: null, used: 0, renewsAt: tomorrow },
      { feature: 'speaking_minutes', type: 'quota', enabled: true, limit: null, used: 0, renewsAt: tomorrow },
      { feature: 'placement_retake', type: 'quota', enabled: true, limit: null, used: 0, renewsAt: nextMonth },
      { feature: 'advanced_stats', type: 'boolean', enabled: true, limit: null, used: null, renewsAt: null },
      { feature: 'streak_freezes_max', type: 'quota', enabled: true, limit: 2, used: null, renewsAt: null },
    ]);
  });
});
