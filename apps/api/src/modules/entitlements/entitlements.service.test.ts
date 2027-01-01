import { users } from '@unblock/db/schema/auth/users';
import { planFeatures, type NewPlanFeature } from '@unblock/db/schema/entitlements/plan-features';
import { userProfiles } from '@unblock/db/schema/profile/user-profiles';
import { seedFreePlan } from '@unblock/db/seeds/entitlements/free-plan';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { createTestDependencies, type TestDependencies } from '@/testing/create-test-dependencies';

const adminId = '0198f2a4-7c1e-7b52-9d57-2f1f5f7b6a10';
const noon = new Date('2026-01-15T12:00:00Z');
const nextMidnightInBogota = '2026-01-16T05:00:00.000Z';

let now = noon;
let dependencies: TestDependencies;
let userId: string;

beforeAll(async () => {
  dependencies = await createTestDependencies({ clock: { now: () => now } });
});

beforeEach(async () => {
  now = noon;
  await dependencies.database.delete(planFeatures);
  await seedFreePlan(dependencies.database);
  await dependencies.database.delete(users);
  userId = await createLearner('ana@example.com');
});

afterAll(async () => {
  await dependencies.closeDatabase();
});

async function createLearner(email: string): Promise<string> {
  const [user] = await dependencies.database.insert(users).values({ name: 'Ana', email }).returning();
  const id = user?.id ?? '';
  await dependencies.database.insert(userProfiles).values({ userId: id, uiLanguage: 'es', timezone: 'America/Bogota' });

  return id;
}

async function editPlan(
  feature: NewPlanFeature['featureKey'],
  change: Partial<Pick<NewPlanFeature, 'enabled' | 'limitValue' | 'updatedBy'>>,
): Promise<void> {
  await dependencies.database.update(planFeatures).set(change).where(eq(planFeatures.featureKey, feature));
}

async function readUsed(id: string, feature: string): Promise<number | null | undefined> {
  const entitlements = await dependencies.entitlements.list(id);

  return entitlements.find((entitlement) => entitlement.feature === feature)?.used;
}

describe('EntitlementsService', () => {
  it('counts an unlimited feature without ever refusing it', async () => {
    const { entitlements } = dependencies;

    await entitlements.consume(userId, 'speaking_minutes', 500);
    await entitlements.consume(userId, 'speaking_minutes', 500);

    expect(await entitlements.check(userId, 'speaking_minutes', 10_000)).toBe(true);
    expect(await readUsed(userId, 'speaking_minutes')).toBe(1000);
  });

  it('refuses a feature that the plan turns off', async () => {
    const { entitlements } = dependencies;
    await editPlan('advanced_stats', { enabled: false });
    await editPlan('daily_stages', { enabled: false });
    const refusal = (feature: string) => ({
      status: 403,
      code: 'entitlement.required',
      details: { meta: { feature } },
    });

    expect(await entitlements.check(userId, 'advanced_stats')).toBe(false);
    await expect(entitlements.assert(userId, 'advanced_stats')).rejects.toMatchObject(refusal('advanced_stats'));
    await expect(entitlements.consume(userId, 'daily_stages', 1)).rejects.toMatchObject(refusal('daily_stages'));
  });

  it('refuses a feature that has no row in the plan', async () => {
    await dependencies.database.delete(planFeatures).where(eq(planFeatures.featureKey, 'advanced_stats'));

    expect(await dependencies.entitlements.check(userId, 'advanced_stats')).toBe(false);
  });

  it('blocks the second use of a quota of one per day until the next midnight of the learner', async () => {
    const { entitlements } = dependencies;
    await editPlan('daily_stages', { limitValue: 1 });
    const refusal = {
      status: 403,
      code: 'entitlement.quota_exceeded',
      details: { meta: { feature: 'daily_stages', renewsAt: nextMidnightInBogota } },
    };

    await entitlements.assert(userId, 'daily_stages');
    await entitlements.consume(userId, 'daily_stages', 1);

    await expect(entitlements.consume(userId, 'daily_stages', 1)).rejects.toMatchObject(refusal);
    await expect(entitlements.assert(userId, 'daily_stages')).rejects.toMatchObject(refusal);
    now = new Date(nextMidnightInBogota);
    await entitlements.consume(userId, 'daily_stages', 1);
    expect(await readUsed(userId, 'daily_stages')).toBe(1);
  });

  it('counts nothing when the amount does not fit whole', async () => {
    const { entitlements } = dependencies;
    await editPlan('speaking_minutes', { limitValue: 5 });

    await expect(entitlements.consume(userId, 'speaking_minutes', 6)).rejects.toThrow();
    await entitlements.consume(userId, 'speaking_minutes', 4);
    await expect(entitlements.consume(userId, 'speaking_minutes', 2)).rejects.toThrow();

    expect(await readUsed(userId, 'speaking_minutes')).toBe(4);
    expect(await entitlements.check(userId, 'speaking_minutes', 1)).toBe(true);
    expect(await entitlements.check(userId, 'speaking_minutes', 2)).toBe(false);
  });

  it('keeps the use of each learner apart', async () => {
    const otherUserId = await createLearner('luis@example.com');

    await dependencies.entitlements.consume(userId, 'daily_stages', 3);

    expect(await readUsed(otherUserId, 'daily_stages')).toBe(0);
  });

  it('forgets a use when its transaction is rolled back', async () => {
    const { database, entitlements } = dependencies;

    await expect(
      database.transaction(async (tx) => {
        await entitlements.consume(userId, 'daily_stages', 1, tx);
        throw new Error('the next step failed');
      }),
    ).rejects.toThrow('the next step failed');

    expect(await readUsed(userId, 'daily_stages')).toBe(0);
  });

  it('compares a maximum to hold without counting uses', async () => {
    const { entitlements } = dependencies;

    expect(await entitlements.check(userId, 'streak_freezes_max', 2)).toBe(true);
    expect(await entitlements.check(userId, 'streak_freezes_max', 3)).toBe(false);
    await expect(entitlements.consume(userId, 'streak_freezes_max', 1)).rejects.toThrow('is not counted');
  });
});

describe('free plan seed', () => {
  it('restores a drifted limit but keeps the one an admin edited', async () => {
    await editPlan('daily_stages', { limitValue: 1 });
    await editPlan('streak_freezes_max', { limitValue: 5, updatedBy: adminId });

    await seedFreePlan(dependencies.database);

    const entitlements = await dependencies.entitlements.list(userId);
    expect(entitlements.find(({ feature }) => feature === 'daily_stages')?.limit).toBeNull();
    expect(entitlements.find(({ feature }) => feature === 'streak_freezes_max')?.limit).toBe(5);
  });
});
