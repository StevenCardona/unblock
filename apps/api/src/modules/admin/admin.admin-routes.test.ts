import type { Express } from 'express';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { buildApp } from '@/app';
import { createTestAdmin } from '@/testing/create-test-admin';
import { createTestDependencies, type TestDependencies } from '@/testing/create-test-dependencies';
import { testEnv } from '@/testing/test-env';

const email = 'boss@example.com';

let dependencies: TestDependencies;
let app: Express;

beforeAll(async () => {
  // Better Auth reads the real clock, so both clocks move together
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-15T12:00:00Z') });
  dependencies = await createTestDependencies({ clock: { now: () => new Date() } });
  app = buildApp(dependencies, testEnv);
});

afterAll(async () => {
  vi.useRealTimers();
  await dependencies.closeDatabase();
});

describe('audit log', () => {
  it('reads the changes newest first, by page and by person', async () => {
    const { adminId, browser } = await createTestAdmin(app, dependencies, { email, role: 'super_admin' });
    for (const name of ['First', 'Second', 'Third']) {
      await browser
        .post('/api/admin/admins')
        .send({ name, email: `${name}-${email}`, role: 'analyst' })
        .expect(204);
      vi.setSystemTime(Date.now() + 1000);
    }

    const firstPage = await browser.get(`/api/admin/audit-log?actorId=${adminId}&pageSize=2`);
    const secondPage = await browser.get(`/api/admin/audit-log?actorId=${adminId}&pageSize=2&page=2`);

    expect(firstPage.body).toMatchObject({
      items: [
        { actorName: 'Ana Team', after: { name: 'Third' } },
        { actorName: 'Ana Team', after: { name: 'Second' } },
      ],
      page: 1,
      pageSize: 2,
      total: 3,
    });
    expect(secondPage.body).toMatchObject({ items: [{ after: { name: 'First' } }], total: 3 });
  });
});
