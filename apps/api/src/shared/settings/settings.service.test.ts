import type { Database } from '@unblock/db/client';
import { appSettings } from '@unblock/db/schema/settings/app-settings';
import { appSettingSeeds, seedAppSettings } from '@unblock/db/seeds/settings/app-settings';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { createTestDatabase, type TestDatabase } from '@/testing/create-test-database';

import { settingDefinitions } from './setting-definitions.ts';
import { SettingsService } from './settings.service.ts';

const readsMaximum = eq(appSettings.key, 'rate_limit.reads.max');
const adminId = '0198f2a4-7c1e-7b52-9d57-2f1f5f7b6a10';

let testDatabase: TestDatabase;
let database: Database;

beforeAll(async () => {
  testDatabase = await createTestDatabase();
  database = testDatabase.database;
});

beforeEach(async () => {
  await database.delete(appSettings);
  await seedAppSettings(database);
});

afterAll(async () => {
  await testDatabase.pglite.close();
});

describe('SettingsService', () => {
  it('returns the seeded value and sees a change once 60 seconds have passed', async () => {
    let now = new Date('2026-01-15T12:00:00.000Z');
    const settings = new SettingsService({ database, clock: { now: () => now } });

    const seededValue = await settings.get('rate_limit.reads.max');
    await database.update(appSettings).set({ value: 50 }).where(readsMaximum);
    now = new Date('2026-01-15T12:00:59.999Z');
    const cachedValue = await settings.get('rate_limit.reads.max');
    now = new Date('2026-01-15T12:01:00.000Z');
    const changedValue = await settings.get('rate_limit.reads.max');

    expect([seededValue, cachedValue, changedValue]).toEqual([600, 600, 50]);
  });

  it('names the setting when its stored value is invalid', async () => {
    const settings = new SettingsService({ database, clock: { now: () => new Date() } });
    await database.update(appSettings).set({ value: 'many' }).where(readsMaximum);

    await expect(settings.get('rate_limit.reads.max')).rejects.toThrow('rate_limit.reads.max');
  });
});

describe('app settings seeds', () => {
  it('has one valid seed per definition and no other', () => {
    const seededKeys = appSettingSeeds.map((seed) => seed.key);

    expect(seededKeys.toSorted()).toEqual(Object.keys(settingDefinitions).toSorted());
    for (const [key, definition] of Object.entries(settingDefinitions)) {
      const seed = appSettingSeeds.find((candidate) => candidate.key === key);

      expect(definition.safeParse(seed?.value).success, key).toBe(true);
    }
  });

  it('changes nothing when it runs twice', async () => {
    const rowsBefore = await database.select().from(appSettings).orderBy(appSettings.key);

    await seedAppSettings(database);

    const rowsAfter = await database.select().from(appSettings).orderBy(appSettings.key);
    expect(rowsAfter).toEqual(rowsBefore);
  });

  it('restores a drifted value but keeps the one an admin edited', async () => {
    const writesMaximum = eq(appSettings.key, 'rate_limit.writes.max');
    await database.update(appSettings).set({ value: 1 }).where(writesMaximum);
    await database.update(appSettings).set({ value: 2, updatedBy: adminId }).where(readsMaximum);

    await seedAppSettings(database);

    const [writes] = await database.select().from(appSettings).where(writesMaximum);
    const [reads] = await database.select().from(appSettings).where(readsMaximum);
    expect(writes?.value).toBe(120);
    expect(reads?.value).toBe(2);
  });
});
