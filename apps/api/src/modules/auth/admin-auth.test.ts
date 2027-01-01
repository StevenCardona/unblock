import { users } from '@unblock/db/schema/auth/users';
import { appSettings } from '@unblock/db/schema/settings/app-settings';
import { eq } from 'drizzle-orm';
import type { Express } from 'express';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildApp } from '@/app';
import {
  createAdminBrowser,
  createTestAdmin,
  createTestAdminAccount,
  createTotpCode,
  setUpAuthenticator,
} from '@/testing/create-test-admin';
import { createTestDependencies, type TestDependencies } from '@/testing/create-test-dependencies';
import { createTestSession, testPassword, waitForCode, waitForEmail } from '@/testing/create-test-session';
import { testEnv } from '@/testing/test-env';

const minuteMs = 60_000;

let dependencies: TestDependencies;
let app: Express;
let email: string;
let userNumber = 0;

beforeAll(async () => {
  // Better Auth reads the real clock, so both clocks move together
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-15T12:00:00Z') });
  dependencies = await createTestDependencies({ clock: { now: () => new Date() } });
  // The rate limit has its own tests; here it would stop the attempts first
  await dependencies.database.update(appSettings).set({ value: 1000 }).where(eq(appSettings.group, 'rate_limit'));
  app = buildApp(dependencies, testEnv);
});

beforeEach(() => {
  userNumber += 1;
  email = `team${userNumber.toString()}@example.com`;
});

afterAll(async () => {
  vi.useRealTimers();
  await dependencies.closeDatabase();
});

function signIn(browser = createAdminBrowser(app), password = testPassword) {
  return browser.post('/api/admin/auth/sign-in/email').send({ email, password });
}

function advance(milliseconds: number) {
  vi.setSystemTime(Date.now() + milliseconds);
}

describe('sign-in of the panel', () => {
  it('opens the panel only after the authenticator app is set up', async () => {
    await createTestAdminAccount(app, dependencies, { email, role: 'analyst' });
    const browser = createAdminBrowser(app);

    await signIn(browser).expect(200);
    const beforeTheApp = await browser.get('/api/admin/me');
    await setUpAuthenticator(browser, email);
    const afterTheApp = await browser.get('/api/admin/me');

    expect(beforeTheApp.status).toBe(403);
    expect(beforeTheApp.body).toMatchObject({ code: 'auth.two_factor_required' });
    expect(afterTheApp.status).toBe(200);
    expect(afterTheApp.body).toMatchObject({ name: 'Ana Team', email, role: 'analyst' });
  });

  it('asks for the code at every sign-in, also when the browser asks to be remembered', async () => {
    const { totpUri } = await createTestAdmin(app, dependencies, { email, role: 'support' });
    const browser = createAdminBrowser(app);

    await signIn(browser).expect(200);
    await browser
      .post('/api/admin/auth/two-factor/verify-totp')
      .send({ code: createTotpCode(totpUri), trustDevice: true })
      .expect(200);
    await browser.get('/api/admin/me').expect(200);
    await browser.post('/api/admin/auth/sign-out').send({}).expect(200);
    const secondSignIn = await signIn(browser);

    expect(secondSignIn.body).toMatchObject({ twoFactorRedirect: true });
    await browser.get('/api/admin/me').expect(401);
  });

  it('accepts each recovery code once', async () => {
    const { backupCodes } = await createTestAdmin(app, dependencies, { email, role: 'support' });
    const [code] = backupCodes;
    const browser = createAdminBrowser(app);
    const secondBrowser = createAdminBrowser(app);

    await signIn(browser).expect(200);
    await browser.post('/api/admin/auth/two-factor/verify-backup-code').send({ code }).expect(200);
    await signIn(secondBrowser).expect(200);
    const secondUse = await secondBrowser.post('/api/admin/auth/two-factor/verify-backup-code').send({ code });

    await browser.get('/api/admin/me').expect(200);
    expect(secondUse.status).toBe(401);
    await secondBrowser.get('/api/admin/me').expect(401);
  });

  it('does not let an older session replace the authenticator app', async () => {
    await createTestAdminAccount(app, dependencies, { email, role: 'support' });
    const olderSession = createAdminBrowser(app);
    await signIn(olderSession).expect(200);
    await setUpAuthenticator(createAdminBrowser(app), email);

    const response = await olderSession.post('/api/admin/auth/two-factor/enable').send({ password: testPassword });

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({ code: 'TWO_FACTOR_ALREADY_ENABLED' });
    await olderSession.get('/api/admin/me').expect(403);
  });

  it('locks the email after 5 wrong codes', async () => {
    const { totpUri } = await createTestAdmin(app, dependencies, { email, role: 'support' });
    const browser = createAdminBrowser(app);
    const wrongCode = createTotpCode(totpUri).replace(/\d$/, (digit) => ((Number(digit) + 1) % 10).toString());

    await signIn(browser).expect(200);
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await browser.post('/api/admin/auth/two-factor/verify-totp').send({ code: wrongCode });
    }
    const whileLocked = await signIn();
    advance(16 * minuteMs);
    const afterThePause = await signIn();

    await waitForEmail(dependencies.emailSender, email, 'sign-in-locked');
    expect(whileLocked.status).toBe(429);
    expect(afterThePause.status).toBe(200);
  });

  it('answers a learner with the right password like a wrong password', async () => {
    await createTestSession(app, dependencies.emailSender, email);

    const learner = await signIn();
    const wrongPassword = await signIn(createAdminBrowser(app), 'another long password');

    expect(learner.status).toBe(401);
    expect(learner.body).toEqual(wrongPassword.body);
    expect(learner.headers['set-cookie']).toBeUndefined();
  });

  it('does not accept the cookie of the web under the name of the panel', async () => {
    await createTestSession(app, dependencies.emailSender, email);
    await dependencies.database.update(users).set({ role: 'super_admin' }).where(eq(users.email, email));
    const web = createAdminBrowser(app).set('origin', 'http://localhost:3002');
    await web.post('/api/auth/sign-in/email').send({ email, password: testPassword }).expect(200);
    await web.post('/api/auth/two-factor/send-otp').send({}).expect(200);
    const code = await waitForCode(dependencies.emailSender, email, 'sign-in-code');
    const verified = await web.post('/api/auth/two-factor/verify-otp').send({ code }).expect(200);
    const webCookies = verified.headers['set-cookie'] as unknown as string[];
    const sessionCookie = webCookies.find((cookie) => cookie.startsWith('unblock.session_token=')) ?? '';
    const renamedCookie = sessionCookie.replace('unblock.', 'unblock-admin.').split(';')[0] ?? '';

    const withTheWebCookie = await web.get('/api/admin/me');
    const withTheRenamedCookie = await createAdminBrowser(app).get('/api/admin/me').set('cookie', renamedCookie);

    expect(renamedCookie).toMatch(/^unblock-admin\.session_token=.+/);
    expect(withTheWebCookie.status).toBe(401);
    expect(withTheRenamedCookie.status).toBe(403);
    expect(withTheRenamedCookie.body).toMatchObject({ code: 'auth.two_factor_required' });
  });

  it('exposes no other endpoint of Better Auth', async () => {
    const { browser } = await createTestAdmin(app, dependencies, { email, role: 'super_admin' });

    for (const path of ['/sign-up/email', '/two-factor/disable', '/admin/set-role', '/admin/impersonate-user']) {
      await browser.post(`/api/admin/auth${path}`).send({}).expect(404);
    }
  });
});
