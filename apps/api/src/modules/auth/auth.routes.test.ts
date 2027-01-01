import { appSettings } from '@unblock/db/schema/settings/app-settings';
import { sessions } from '@unblock/db/schema/auth/sessions';
import { users } from '@unblock/db/schema/auth/users';
import { verifications } from '@unblock/db/schema/auth/verifications';
import { consents } from '@unblock/db/schema/privacy/consents';
import { userProfiles } from '@unblock/db/schema/profile/user-profiles';
import { eq } from 'drizzle-orm';
import type { Express } from 'express';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildApp } from '@/app';
import { createTestDependencies, type TestDependencies } from '@/testing/create-test-dependencies';
import {
  createTestBrowser,
  createTestSession,
  signUpDetails,
  testPassword,
  waitForCode,
  waitForEmail,
} from '@/testing/create-test-session';
import { testEnv } from '@/testing/test-env';

const genericAnswer = { success: true };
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
  email = `ana${userNumber.toString()}@example.com`;
});

afterEach(() => {
  dependencies.emailSender.sentEmails.length = 0;
});

afterAll(async () => {
  vi.useRealTimers();
  await dependencies.closeDatabase();
});

function signUp(details: object = signUpDetails, address = email) {
  return createTestBrowser(app)
    .post('/api/auth/sign-up/email')
    .set('user-agent', 'test browser')
    .send({ name: 'Ana', email: address, password: testPassword, ...details });
}

function signIn(browser = createTestBrowser(app), password = testPassword) {
  return browser.post('/api/auth/sign-in/email').send({ email, password });
}

function advance(milliseconds: number) {
  vi.setSystemTime(Date.now() + milliseconds);
}

function findUser() {
  return dependencies.database.select().from(users).where(eq(users.email, email));
}

/** A code that is surely wrong. */
function changeCode(code: string) {
  return code.replace(/\d$/, (digit) => ((Number(digit) + 1) % 10).toString());
}

describe('sign-up', () => {
  it('sends a 6-digit code that confirms the email and opens a session', async () => {
    const browser = createTestBrowser(app);
    const signUpResponse = await signUp();
    const code = await waitForCode(dependencies.emailSender, email, 'verification-code');

    const verifyResponse = await browser.post('/api/auth/email-otp/verify-email').send({ email, otp: code });
    const meResponse = await browser.get('/api/me');

    expect(signUpResponse.body).toEqual(genericAnswer);
    expect(code).toMatch(/^\d{6}$/);
    expect(verifyResponse.status).toBe(200);
    expect(meResponse.status).toBe(200);
  });

  it('stores the profile and the three consents with version, address and browser', async () => {
    await signUp().expect(200);

    const [user] = await findUser();
    const userId = user?.id ?? '';
    const [profile] = await dependencies.database.select().from(userProfiles).where(eq(userProfiles.userId, userId));
    const storedConsents = await dependencies.database.select().from(consents).where(eq(consents.userId, userId));

    expect(profile).toMatchObject({ uiLanguage: 'es', timezone: 'America/Bogota', accountStatus: 'active' });
    expect(storedConsents.map(({ type, version }) => ({ type, version }))).toEqual([
      { type: 'terms', version: '0.1-draft' },
      { type: 'privacy', version: '0.1-draft' },
      { type: 'adult_declaration', version: null },
    ]);
    for (const consent of storedConsents) {
      expect(consent).toMatchObject({ granted: true, userAgent: 'test browser' });
      expect(consent.ip).toMatch(/127\.0\.0\.1$/);
    }
  });

  it.each([
    ['no consents', {}],
    ['no age declaration', { ...signUpDetails, consents: { ...signUpDetails.consents, isAdult: false } }],
    ['an old version of the terms', { ...signUpDetails, consents: { ...signUpDetails.consents, termsVersion: '0' } }],
  ])('refuses %s and creates no user', async (_case, details) => {
    const response = await signUp(details);

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ code: 'CONSENTS_REQUIRED' });
    expect(await findUser()).toEqual([]);
  });

  it('refuses a password of 9 characters', async () => {
    const response = await signUp({ ...signUpDetails, password: '123456789' });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ code: 'PASSWORD_TOO_SHORT' });
  });

  it('uses a new minimum length of the password a minute after an admin changes it', async () => {
    const minimumLength = eq(appSettings.key, 'auth.password_min_length');
    await dependencies.database.update(appSettings).set({ value: 40 }).where(minimumLength);
    advance(minuteMs + 1000);

    const response = await signUp();

    await dependencies.database.update(appSettings).set({ value: 10 }).where(minimumLength);
    advance(minuteMs + 1000);
    expect(response.body).toMatchObject({ code: 'PASSWORD_TOO_SHORT' });
  });

  it('never lets the client choose its role', async () => {
    await signUp({ ...signUpDetails, role: 'super_admin' });

    const createdUsers = await findUser();

    expect(createdUsers.every((user) => user.role === 'user')).toBe(true);
  });

  it('answers the same when the email already has an account, leaves it as it was and tells the owner', async () => {
    await createTestSession(app, dependencies.emailSender, email);
    const usersBefore = await findUser();
    dependencies.emailSender.sentEmails.length = 0;

    const response = await signUp({ ...signUpDetails, password: 'another long password' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(genericAnswer);
    expect(await findUser()).toEqual(usersBefore);
    expect(dependencies.emailSender.sentEmails).toEqual([
      { to: email, locale: 'es', content: { template: 'already-registered' } },
    ]);
  });

  it('starts again when the email was never confirmed', async () => {
    await signUp().expect(200);
    const firstCode = await waitForCode(dependencies.emailSender, email, 'verification-code');
    await signUp({ ...signUpDetails, password: 'another long password' }).expect(200);
    const secondCode = await waitForCode(dependencies.emailSender, email, 'verification-code');
    const browser = createTestBrowser(app);

    await browser.post('/api/auth/email-otp/verify-email').send({ email, otp: secondCode }).expect(200);
    const signInResponse = await signIn(createTestBrowser(app), 'another long password');

    expect(firstCode).not.toBe(secondCode);
    expect(signInResponse.body).toMatchObject({ twoFactorRedirect: true });
  });
});

describe('codes', () => {
  it('stores only a hash of the code', async () => {
    await signUp().expect(200);
    const code = await waitForCode(dependencies.emailSender, email, 'verification-code');

    const [stored] = await dependencies.database
      .select()
      .from(verifications)
      .where(eq(verifications.identifier, `email-verification-otp-${email}`));

    expect(stored?.value).not.toContain(code);
  });

  it('refuses a code after 10 minutes', async () => {
    await signUp().expect(200);
    const code = await waitForCode(dependencies.emailSender, email, 'verification-code');
    advance(10 * minuteMs + 1000);

    const response = await createTestBrowser(app).post('/api/auth/email-otp/verify-email').send({ email, otp: code });

    expect(response.status).toBe(400);
  });

  it('sends another code only after 60 seconds, with the same answer', async () => {
    await signUp().expect(200);
    await waitForCode(dependencies.emailSender, email, 'verification-code');
    const askForCode = () =>
      createTestBrowser(app)
        .post('/api/auth/email-otp/send-verification-otp')
        .send({ email, type: 'email-verification' });

    advance(59_000);
    const early = await askForCode();
    const emailsAfterEarly = dependencies.emailSender.sentEmails.length;
    advance(2000);
    const late = await askForCode();
    await waitForCode(dependencies.emailSender, email, 'verification-code');

    expect(early.body).toEqual(genericAnswer);
    expect(emailsAfterEarly).toBe(0);
    expect(late.body).toEqual(genericAnswer);
  });
});

describe('sign-in', () => {
  it('asks for a code by email at every password sign-in', async () => {
    await createTestSession(app, dependencies.emailSender, email);
    const browser = createTestBrowser(app);

    const passwordResponse = await signIn(browser);
    const meWithoutCode = await browser.get('/api/me');
    await browser.post('/api/auth/two-factor/send-otp').send({}).expect(200);
    const code = await waitForCode(dependencies.emailSender, email, 'sign-in-code');
    await browser.post('/api/auth/two-factor/verify-otp').send({ code }).expect(200);
    const meWithCode = await browser.get('/api/me');
    const secondSignIn = await signIn(browser);

    expect(passwordResponse.body).toEqual({ twoFactorRedirect: true, twoFactorMethods: ['otp'] });
    expect(meWithoutCode.status).toBe(401);
    expect(meWithCode.status).toBe(200);
    expect(secondSignIn.body).toMatchObject({ twoFactorRedirect: true });
  });

  it('skips the code for 30 days on a remembered device', async () => {
    await createTestSession(app, dependencies.emailSender, email);
    const browser = createTestBrowser(app);
    await signIn(browser);
    await browser.post('/api/auth/two-factor/send-otp').send({});
    const code = await waitForCode(dependencies.emailSender, email, 'sign-in-code');
    await browser.post('/api/auth/two-factor/verify-otp').send({ code, trustDevice: true }).expect(200);

    const remembered = await signIn(browser);
    const anotherDevice = await signIn();
    advance(30 * 24 * 60 * minuteMs + 1000);
    const afterThirtyDays = await signIn(browser);

    expect(remembered.body).toMatchObject({ user: { email } });
    expect(anotherDevice.body).toMatchObject({ twoFactorRedirect: true });
    expect(afterThirtyDays.body).toMatchObject({ twoFactorRedirect: true });
  });

  it('does not open a session before the email is confirmed, and sends the code again', async () => {
    await signUp().expect(200);
    await waitForCode(dependencies.emailSender, email, 'verification-code');

    const response = await signIn();
    await waitForCode(dependencies.emailSender, email, 'verification-code');

    expect(response.status).toBe(403);
    expect(response.headers).not.toHaveProperty('set-cookie');
  });

  it('protects the session cookie', async () => {
    await signUp().expect(200);
    const code = await waitForCode(dependencies.emailSender, email, 'verification-code');

    const response = await createTestBrowser(app).post('/api/auth/email-otp/verify-email').send({ email, otp: code });
    const cookies = String(response.headers['set-cookie']);

    expect(cookies).toContain('unblock.session_token=');
    expect(cookies).toContain('HttpOnly');
    expect(cookies).toContain('SameSite=Lax');
    expect(cookies).toContain(`Max-Age=${(30 * 24 * 3600).toString()}`);
  });

  it('refuses a request that another site makes with the cookies of the person', async () => {
    const browser = await createTestSession(app, dependencies.emailSender, email);

    const response = await browser.post('/api/auth/sign-out').set('origin', 'https://evil.example.com').send({});

    expect(response.status).toBe(403);
  });
});

describe('lockout', () => {
  it('locks the email for 15 minutes after 5 wrong passwords and tells the owner', async () => {
    await createTestSession(app, dependencies.emailSender, email);

    for (let attempt = 1; attempt <= 5; attempt += 1) {
      const wrongPassword = await signIn(undefined, 'a wrong password');
      expect(wrongPassword.status).toBe(401);
    }
    const whileLocked = await signIn();
    const notice = await waitForEmail(dependencies.emailSender, email, 'sign-in-locked');
    advance(15 * minuteMs + 1000);
    const afterLockout = await signIn();

    expect(whileLocked.status).toBe(429);
    expect(whileLocked.body).toMatchObject({ code: 'ACCOUNT_TEMPORARILY_LOCKED' });
    expect(notice).toEqual({ template: 'sign-in-locked', variables: { lockoutMinutes: 15 } });
    expect(afterLockout.body).toMatchObject({ twoFactorRedirect: true });
  });

  it('adds up wrong passwords and wrong codes, also across sign-ins', async () => {
    await createTestSession(app, dependencies.emailSender, email);
    await signIn(undefined, 'a wrong password');
    await signIn(undefined, 'a wrong password');
    const browser = createTestBrowser(app);
    await signIn(browser);
    await browser.post('/api/auth/two-factor/send-otp').send({});
    const code = await waitForCode(dependencies.emailSender, email, 'sign-in-code');

    for (let attempt = 1; attempt <= 3; attempt += 1) {
      await browser
        .post('/api/auth/two-factor/verify-otp')
        .send({ code: changeCode(code) })
        .expect(401);
    }
    const rightCode = await browser.post('/api/auth/two-factor/verify-otp').send({ code });

    expect(rightCode.status).toBe(429);
  });

  it('locks after 5 wrong codes at sign-up', async () => {
    await signUp().expect(200);
    const code = await waitForCode(dependencies.emailSender, email, 'verification-code');
    const verify = (otp: string) =>
      createTestBrowser(app).post('/api/auth/email-otp/verify-email').send({ email, otp });

    for (let attempt = 1; attempt <= 5; attempt += 1) {
      await verify(changeCode(code)).expect(400);
    }
    const rightCode = await verify(code);

    expect(rightCode.status).toBe(429);
  });

  it('answers an unknown email exactly like a known one', async () => {
    const statuses: number[] = [];

    for (let attempt = 1; attempt <= 6; attempt += 1) {
      const response = await signIn();
      statuses.push(response.status);
    }

    expect(statuses).toEqual([401, 401, 401, 401, 401, 429]);
    expect(dependencies.emailSender.sentEmails).toEqual([]);
  });

  it('forgets the failures after a complete sign-in', async () => {
    await createTestSession(app, dependencies.emailSender, email);
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      await signIn(undefined, 'a wrong password');
    }
    const browser = createTestBrowser(app);
    await signIn(browser);
    await browser.post('/api/auth/two-factor/send-otp').send({});
    const code = await waitForCode(dependencies.emailSender, email, 'sign-in-code');
    await browser.post('/api/auth/two-factor/verify-otp').send({ code }).expect(200);

    await signIn(undefined, 'a wrong password');
    const nextSignIn = await signIn();

    expect(nextSignIn.status).toBe(200);
  });
});

describe('password reset', () => {
  const newPassword = 'a brand new password';

  function askForReset(address: string) {
    return createTestBrowser(app).post('/api/auth/email-otp/request-password-reset').send({ email: address });
  }

  it('answers the same for a known and an unknown email', async () => {
    await createTestSession(app, dependencies.emailSender, email);

    const known = await askForReset(email);
    const unknown = await askForReset('nobody@example.com');
    await waitForCode(dependencies.emailSender, email, 'reset-code');

    expect(known.status).toBe(200);
    expect(unknown.status).toBe(known.status);
    expect(unknown.body).toEqual(known.body);
    expect(dependencies.emailSender.sentEmails).toEqual([]);
  });

  it('changes the password, closes every session and tells the owner', async () => {
    const browser = await createTestSession(app, dependencies.emailSender, email);
    await askForReset(email);
    const otp = await waitForCode(dependencies.emailSender, email, 'reset-code');

    await createTestBrowser(app)
      .post('/api/auth/email-otp/reset-password')
      .send({ email, otp, password: newPassword })
      .expect(200);
    const [user] = await findUser();
    const openSessions = await dependencies.database
      .select()
      .from(sessions)
      .where(eq(sessions.userId, user?.id ?? ''));
    const meResponse = await browser.get('/api/me');
    const oldPassword = await signIn();
    const withNewPassword = await signIn(undefined, newPassword);
    await waitForEmail(dependencies.emailSender, email, 'password-changed');

    expect(openSessions).toEqual([]);
    expect(meResponse.status).toBe(401);
    expect(oldPassword.status).toBe(401);
    expect(withNewPassword.body).toMatchObject({ twoFactorRedirect: true });
  });
});

describe('endpoints of Better Auth that skip our rules', () => {
  it.each([
    ['post', '/sign-in/email-otp'],
    ['post', '/two-factor/disable'],
    ['post', '/forget-password/email-otp'],
    ['post', '/admin/set-role'],
    ['get', '/admin/list-users'],
  ] as const)('answers 404 to %s %s', async (method, path) => {
    const response = await createTestBrowser(app)[method](`/api/auth${path}`);

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ code: 'route.not_found' });
  });
});
