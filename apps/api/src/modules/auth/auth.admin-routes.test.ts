import { adminRoleSchema, type AdminRole } from '@unblock/contracts/admin/admin-role';
import { auditLog } from '@unblock/db/schema/admin/audit-log';
import { users } from '@unblock/db/schema/auth/users';
import { appSettings } from '@unblock/db/schema/settings/app-settings';
import { eq } from 'drizzle-orm';
import type { Express } from 'express';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildApp } from '@/app';
import { RecordAuditEntryUseCase } from '@/modules/admin/use-cases/record-audit-entry/record-audit-entry.use-case';
import { createAdminBrowser, createTestAdmin } from '@/testing/create-test-admin';
import { createTestDependencies, type TestDependencies } from '@/testing/create-test-dependencies';
import { createTestSession, testPassword, waitForEmail } from '@/testing/create-test-session';
import { testEnv } from '@/testing/test-env';

const unknownAdminId = '01940000-0000-7000-8000-000000000000';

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

function findAuditEntries(entityId: string) {
  return dependencies.database.select().from(auditLog).where(eq(auditLog.entityId, entityId));
}

describe('roles of the panel', () => {
  const allowedRoles: Record<string, AdminRole[]> = {
    '/api/admin/me': adminRoleSchema.options,
    '/api/admin/admins': ['super_admin'],
    '/api/admin/audit-log': ['super_admin'],
  };

  it.each(adminRoleSchema.options)('gives %s only what its role allows', async (role) => {
    const { browser } = await createTestAdmin(app, dependencies, { email, role });

    for (const [path, roles] of Object.entries(allowedRoles)) {
      const response = await browser.get(path);

      expect(response.status, path).toBe(roles.includes(role) ? 200 : 403);
    }
    const creation = await browser.post('/api/admin/admins').send({});
    const change = await browser.patch(`/api/admin/admins/${unknownAdminId}`).send({ isActive: false });

    expect(creation.status).toBe(role === 'super_admin' ? 400 : 403);
    expect(change.status).toBe(role === 'super_admin' ? 404 : 403);
  });

  it('answers 401 without a session and with a learner session', async () => {
    const learner = await createTestSession(app, dependencies.emailSender, email);

    for (const path of Object.keys(allowedRoles)) {
      await createAdminBrowser(app).get(path).expect(401);
      await learner.get(path).expect(401);
    }
  });
});

describe('accounts of the team', () => {
  it('creates an account, emails the link to create the password and records it', async () => {
    const { adminId, browser } = await createTestAdmin(app, dependencies, { email, role: 'super_admin' });
    const newEmail = `new-${email}`;

    const response = await browser
      .post('/api/admin/admins')
      .send({ name: 'Leo', email: newEmail.toUpperCase(), role: 'content_editor' });

    const invitation = await waitForEmail(dependencies.emailSender, newEmail, 'admin-invitation');
    const list = await browser.get('/api/admin/admins');
    const { items } = list.body as { items: { id: string; email: string }[] };
    const created = items.find((admin) => admin.email === newEmail);
    expect(response.status).toBe(204);
    expect(invitation).toMatchObject({ variables: { setPasswordUrl: 'http://localhost:3003/forgot-password' } });
    expect(created).toMatchObject({ name: 'Leo', role: 'content_editor', isActive: true, hasAuthenticator: false });
    expect(await findAuditEntries(created?.id ?? '')).toMatchObject([
      {
        actorId: adminId,
        action: 'admin.created',
        entity: 'admin',
        before: null,
        after: { name: 'Leo', email: newEmail, role: 'content_editor', isActive: true },
        requestId: response.headers['x-request-id'],
      },
    ]);
  });

  it('refuses an email that already has an account, also of a learner', async () => {
    const { browser } = await createTestAdmin(app, dependencies, { email, role: 'super_admin' });
    await createTestSession(app, dependencies.emailSender, `learner-${email}`);

    const response = await browser
      .post('/api/admin/admins')
      .send({ name: 'Leo', email: `learner-${email}`, role: 'support' });

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({ code: 'admin.email_taken' });
  });

  it('changes a role at once and records the values before and after', async () => {
    const { adminId, browser } = await createTestAdmin(app, dependencies, { email, role: 'super_admin' });
    const editor = await createTestAdmin(app, dependencies, { email: `editor-${email}`, role: 'content_editor' });

    await browser.patch(`/api/admin/admins/${editor.adminId}`).send({ role: 'super_admin' }).expect(204);

    await editor.browser.get('/api/admin/admins').expect(200);
    expect(await findAuditEntries(editor.adminId)).toMatchObject([
      {
        actorId: adminId,
        action: 'admin.updated',
        before: { role: 'content_editor', isActive: true },
        after: { role: 'super_admin', isActive: true },
      },
    ]);
  });

  it('closes the sessions of a deactivated member, who cannot enter until they are active again', async () => {
    const { browser } = await createTestAdmin(app, dependencies, { email: `boss-${email}`, role: 'super_admin' });
    const member = await createTestAdmin(app, dependencies, { email, role: 'support' });

    await browser.patch(`/api/admin/admins/${member.adminId}`).send({ isActive: false }).expect(204);
    await member.browser.get('/api/admin/me').expect(401);
    const whileInactive = await signIn();
    await browser.patch(`/api/admin/admins/${member.adminId}`).send({ isActive: true }).expect(204);
    const whenActiveAgain = await signIn();

    expect(whileInactive.status).toBe(403);
    expect(whenActiveAgain.status).toBe(200);
  });

  it('never leaves the panel without a super admin, also with two changes at the same time', async () => {
    await dependencies.database.update(users).set({ role: 'analyst' }).where(eq(users.role, 'super_admin'));
    const first = await createTestAdmin(app, dependencies, { email, role: 'super_admin' });
    const second = await createTestAdmin(app, dependencies, { email: `second-${email}`, role: 'super_admin' });

    const answers = await Promise.all([
      first.browser.patch(`/api/admin/admins/${second.adminId}`).send({ role: 'support' }),
      second.browser.patch(`/api/admin/admins/${first.adminId}`).send({ isActive: false }),
    ]);

    const list = await dependencies.database.select().from(users).where(eq(users.role, 'super_admin'));
    expect(answers.filter(({ status }) => status === 204)).toHaveLength(1);
    expect(list.filter(({ banned }) => !banned)).toHaveLength(1);
  });

  it('refuses to remove the last super admin', async () => {
    await dependencies.database.update(users).set({ role: 'analyst' }).where(eq(users.role, 'super_admin'));
    const { adminId, browser } = await createTestAdmin(app, dependencies, { email, role: 'super_admin' });

    for (const change of [{ role: 'support' }, { isActive: false }]) {
      const response = await browser.patch(`/api/admin/admins/${adminId}`).send(change);

      expect(response.status).toBe(409);
      expect(response.body).toMatchObject({ code: 'admin.last_super_admin' });
    }
    expect(await findAuditEntries(adminId)).toEqual([]);
  });

  it('saves no change when the audit entry cannot be written', async () => {
    const { browser } = await createTestAdmin(app, dependencies, { email: `boss-${email}`, role: 'super_admin' });
    const member = await createTestAdmin(app, dependencies, { email, role: 'support' });
    const audit = vi.spyOn(RecordAuditEntryUseCase.prototype, 'execute').mockRejectedValue(new Error('no audit'));

    const response = await browser.patch(`/api/admin/admins/${member.adminId}`).send({ role: 'analyst' });
    audit.mockRestore();

    const [user] = await dependencies.database.select().from(users).where(eq(users.id, member.adminId));
    expect(response.status).toBe(500);
    expect(user?.role).toBe('support');
  });
});
