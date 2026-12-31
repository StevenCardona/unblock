import { createHash } from 'node:crypto';

import supertest from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { buildApp } from '@/app';
import { createTestDependencies, type TestDependencies } from '@/testing/create-test-dependencies';
import { signUpDetails, testPassword } from '@/testing/create-test-session';
import { testEnv } from '@/testing/test-env';

let dependencies: TestDependencies;

beforeAll(async () => {
  dependencies = await createTestDependencies({ refusesLeakedPasswords: true });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

afterAll(async () => {
  await dependencies.closeDatabase();
});

describe('leaked passwords', () => {
  it('refuses a password of a known leak, and sends out only 5 characters of its hash', async () => {
    const passwordHash = createHash('sha1').update(testPassword).digest('hex').toUpperCase();
    const leakedPasswords = `${passwordHash.slice(5)}:42`;
    const fetchLeaks = vi.fn<typeof fetch>(() => Promise.resolve(new Response(leakedPasswords)));
    vi.stubGlobal('fetch', fetchLeaks);

    const response = await supertest(buildApp(dependencies, testEnv))
      .post('/api/auth/sign-up/email')
      .send({ name: 'Ana', email: 'ana@example.com', password: testPassword, ...signUpDetails });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ code: 'PASSWORD_COMPROMISED' });
    expect(fetchLeaks.mock.calls.map(([url]) => url)).toEqual([
      new URL(`https://api.pwnedpasswords.com/range/${passwordHash.slice(0, 5)}`),
    ]);
  });
});
