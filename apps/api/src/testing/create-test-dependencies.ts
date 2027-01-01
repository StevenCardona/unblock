import { seedDatabase } from '@unblock/db/seeds/seed-database';

import { FakeAdapter } from '@/ai/adapters/fake/fake.adapter';
import { AiGateway } from '@/ai/ai-gateway';
import type { AppDependencies } from '@/dependencies';
import { AuthService } from '@/modules/auth/auth.service';
import { EntitlementsService } from '@/modules/entitlements/entitlements.service';
import { createRateLimitPolicies } from '@/shared/http/rate-limit-policies';
import { createLogger } from '@/shared/logger';
import { SettingsService } from '@/shared/settings/settings.service';
import type { Clock } from '@/shared/time/clock';

import { createTestDatabase, type TestDatabase } from './create-test-database.ts';
import { FakeEmailSender } from './fake-email-sender.ts';

export type TestDependencies = AppDependencies & { emailSender: FakeEmailSender };

type TestDependenciesOptions = { testDatabase?: TestDatabase; clock?: Clock; refusesLeakedPasswords?: boolean };

export const testOrigin = 'http://localhost:3002';
export const testAdminOrigin = 'http://localhost:3003';

const fixedClock: Clock = { now: () => new Date('2026-01-15T12:00:00Z') };

/** A test database with every seed, a fixed clock, fake AI and email, and a silent logger. */
export async function createTestDependencies({
  testDatabase,
  clock = fixedClock,
  refusesLeakedPasswords = false,
}: TestDependenciesOptions = {}): Promise<TestDependencies> {
  const { database, pglite } = testDatabase ?? (await createTestDatabase());
  const settings = new SettingsService({ database, clock });
  const fakeAdapter = new FakeAdapter();
  const emailSender = new FakeEmailSender();
  const logger = createLogger('silent');
  const authConfig = {
    secret: 'a-secret-only-for-tests-of-32-characters',
    webOrigin: testOrigin,
    adminOrigin: testAdminOrigin,
    isProduction: false,
    refusesLeakedPasswords,
  };

  await seedDatabase(database);

  return {
    database,
    closeDatabase: () => pglite.close(),
    clock,
    settings,
    entitlements: new EntitlementsService({ database, clock }),
    rateLimitPolicies: createRateLimitPolicies(settings),
    ai: new AiGateway({
      database,
      settings,
      clock,
      adapters: { gemini: fakeAdapter, groq: fakeAdapter },
    }),
    emailSender,
    auth: new AuthService({ database, clock, settings, emailSender, logger }, authConfig),
    adminOrigin: testAdminOrigin,
    logger,
    serverState: { isDraining: false },
  };
}
