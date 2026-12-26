import { seedDatabase } from '@unblock/db/seeds/seed-database';

import { FakeAdapter } from '@/ai/adapters/fake/fake.adapter';
import { AiGateway } from '@/ai/ai-gateway';
import type { AppDependencies } from '@/dependencies';
import { createRateLimitPolicies } from '@/shared/http/rate-limit-policies';
import { createLogger } from '@/shared/logger';
import { SettingsService } from '@/shared/settings/settings.service';
import type { Clock } from '@/shared/time/clock';

import { createTestDatabase, type TestDatabase } from './create-test-database.ts';

const fixedClock: Clock = { now: () => new Date('2026-01-15T12:00:00Z') };

/** A test database with every seed, a fixed clock, fake AI and a silent logger. */
export async function createTestDependencies(testDatabase?: TestDatabase): Promise<AppDependencies> {
  const { database, pglite } = testDatabase ?? (await createTestDatabase());
  const settings = new SettingsService({ database, clock: fixedClock });
  const fakeAdapter = new FakeAdapter();

  await seedDatabase(database);

  return {
    database,
    closeDatabase: () => pglite.close(),
    clock: fixedClock,
    settings,
    rateLimitPolicies: createRateLimitPolicies(settings),
    ai: new AiGateway({
      database,
      settings,
      clock: fixedClock,
      adapters: { gemini: fakeAdapter, groq: fakeAdapter },
    }),
    logger: createLogger('silent'),
    serverState: { isDraining: false },
  };
}
