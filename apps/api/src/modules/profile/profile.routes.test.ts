import { meSchema } from '@unblock/contracts/profile/me';
import { sessions } from '@unblock/db/schema/auth/sessions';
import { users } from '@unblock/db/schema/auth/users';
import { userProfiles } from '@unblock/db/schema/profile/user-profiles';
import { eq } from 'drizzle-orm';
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

async function findUserId(email: string): Promise<string> {
  const [user] = await dependencies.database.select().from(users).where(eq(users.email, email));

  return user?.id ?? '';
}

describe('GET /api/me', () => {
  it('answers 401 without a session', async () => {
    const response = await supertest(app).get('/api/me');

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ code: 'auth.unauthenticated' });
  });

  it('tells who is signed in and where they are in the journey, counting requests per user', async () => {
    const email = 'ana@example.com';
    const browser = await createTestSession(app, dependencies.emailSender, email);

    const response = await browser.get('/api/me');

    expect(response.status).toBe(200);
    expect(meSchema.parse(response.body)).toEqual({
      user: { id: await findUserId(email), email, name: 'Ana', role: 'user' },
      profile: {
        displayName: null,
        uiLanguage: 'es',
        onboardingCompleted: false,
        placementCompleted: false,
        accountStatus: 'active',
      },
    });
    expect(response.headers['ratelimit-policy']).toContain('q=600; w=60');
  });

  it.each(['blocked', 'deletion_pending'] as const)('answers 403 to an account that is %s', async (accountStatus) => {
    const email = `${accountStatus}@example.com`;
    const browser = await createTestSession(app, dependencies.emailSender, email);
    const userId = await findUserId(email);
    await dependencies.database.update(userProfiles).set({ accountStatus }).where(eq(userProfiles.userId, userId));

    const response = await browser.get('/api/me');

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({ code: 'account.blocked' });
  });

  it('renews the cookie of a session in use', async () => {
    const email = 'renewed@example.com';
    const browser = await createTestSession(app, dependencies.emailSender, email);
    const userId = await findUserId(email);
    const inTwentyDays = new Date(Date.now() + 20 * 24 * 60 * 60 * 1000);
    await dependencies.database.update(sessions).set({ expiresAt: inTwentyDays }).where(eq(sessions.userId, userId));

    const response = await browser.get('/api/me');
    const [session] = await dependencies.database.select().from(sessions).where(eq(sessions.userId, userId));

    expect(String(response.headers['set-cookie'])).toContain('unblock.session_token=');
    expect(session?.expiresAt.getTime()).toBeGreaterThan(inTwentyDays.getTime());
  });
});
