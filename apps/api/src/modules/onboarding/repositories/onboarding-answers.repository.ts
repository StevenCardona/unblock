import type { DatabaseExecutor } from '@unblock/db/client';
import {
  onboardingAnswers,
  type NewOnboardingAnswer,
  type OnboardingAnswer,
} from '@unblock/db/schema/onboarding/onboarding-answers';
import { and, eq, sql } from 'drizzle-orm';

export class OnboardingAnswersRepository {
  constructor(private readonly executor: DatabaseExecutor) {}

  async listByUser(userId: string): Promise<OnboardingAnswer[]> {
    return this.executor.select().from(onboardingAnswers).where(eq(onboardingAnswers.userId, userId));
  }

  async saveMany(answers: NewOnboardingAnswer[]): Promise<void> {
    await this.executor
      .insert(onboardingAnswers)
      .values(answers)
      .onConflictDoUpdate({
        target: [onboardingAnswers.userId, onboardingAnswers.questionKey],
        set: { values: sql`excluded.values`, answeredAt: sql`excluded.answered_at` },
      });
  }

  async delete(userId: string, questionKey: string): Promise<void> {
    await this.executor
      .delete(onboardingAnswers)
      .where(and(eq(onboardingAnswers.userId, userId), eq(onboardingAnswers.questionKey, questionKey)));
  }
}
