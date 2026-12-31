import { users } from '@unblock/db/schema/auth/users';
import { consents } from '@unblock/db/schema/privacy/consents';
import { userProfiles } from '@unblock/db/schema/profile/user-profiles';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createTestDependencies, type TestDependencies } from '@/testing/create-test-dependencies';
import { signUpDetails } from '@/testing/create-test-session';

import { RegisterLearnerUseCase } from './register-learner.use-case.ts';

let dependencies: TestDependencies;

beforeAll(async () => {
  dependencies = await createTestDependencies();
});

afterAll(async () => {
  await dependencies.closeDatabase();
});

describe('RegisterLearnerUseCase', () => {
  it('leaves no user, profile or consent behind when a step fails', async () => {
    const { database } = dependencies;
    const [user] = await database.insert(users).values({ name: 'Ana', email: 'ana@example.com' }).returning();
    const userId = user?.id ?? '';
    // Postgres refuses a text with a null character, so the consents fail after the profile was written
    const signUp = { userId, signUpBody: signUpDetails, ip: null, userAgent: 'broken\0browser' };

    await expect(new RegisterLearnerUseCase(dependencies).execute(signUp)).rejects.toThrow();

    expect(await database.select().from(users)).toEqual([]);
    expect(await database.select().from(userProfiles)).toEqual([]);
    expect(await database.select().from(consents)).toEqual([]);
  });
});
