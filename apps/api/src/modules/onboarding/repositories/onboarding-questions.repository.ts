import type { DatabaseExecutor } from '@unblock/db/client';
import { onboardingOptions, type OnboardingOption } from '@unblock/db/schema/onboarding/onboarding-options';
import { onboardingQuestions, type OnboardingQuestion } from '@unblock/db/schema/onboarding/onboarding-questions';
import { asc } from 'drizzle-orm';

export class OnboardingQuestionsRepository {
  constructor(private readonly executor: DatabaseExecutor) {}

  async listQuestions(): Promise<OnboardingQuestion[]> {
    return this.executor
      .select()
      .from(onboardingQuestions)
      .orderBy(asc(onboardingQuestions.step), asc(onboardingQuestions.sortOrder));
  }

  async listOptions(): Promise<OnboardingOption[]> {
    return this.executor.select().from(onboardingOptions).orderBy(asc(onboardingOptions.sortOrder));
  }
}
