import type { DatabaseExecutor } from '@unblock/db/client';

import { seedAiRoutes } from './ai/ai-routes.ts';
import { seedPrompts } from './ai/prompts.ts';
import { seedFreePlan } from './entitlements/free-plan.ts';
import { seedOnboardingOptions } from './onboarding/onboarding-options.ts';
import { seedOnboardingQuestions } from './onboarding/onboarding-questions.ts';
import { seedLegalDocuments } from './privacy/legal-documents.ts';
import { seedAppSettings } from './settings/app-settings.ts';

/** Every seed, for `pnpm db:seed` and the test database. Running it twice changes nothing. */
export async function seedDatabase(database: DatabaseExecutor): Promise<void> {
  await seedAppSettings(database);
  await seedPrompts(database);
  await seedAiRoutes(database);
  await seedLegalDocuments(database);
  await seedFreePlan(database);
  await seedOnboardingQuestions(database);
  await seedOnboardingOptions(database);
}
