import type { DatabaseExecutor } from '@unblock/db/client';

import { seedAiRoutes } from './ai/ai-routes.ts';
import { seedPrompts } from './ai/prompts.ts';
import { seedCanDoStatements } from './curriculum/can-do-statements.ts';
import { seedErrorCategories } from './curriculum/error-categories.ts';
import { seedRoleScenarios } from './curriculum/role-scenarios.ts';
import { seedSeasonsAndWorlds } from './curriculum/seasons-and-worlds.ts';
import { seedStages } from './curriculum/stages.ts';
import { seedTips } from './curriculum/tips.ts';
import { seedWorldGuides } from './curriculum/world-guides.ts';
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
  await seedWorldGuides(database);
  await seedSeasonsAndWorlds(database);
  await seedCanDoStatements(database);
  await seedStages(database);
  await seedRoleScenarios(database);
  await seedTips(database);
  await seedErrorCategories(database);
}
