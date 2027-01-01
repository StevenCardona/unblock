import { pgTable, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { users } from '../auth/users.ts';
import { onboardingQuestions } from './onboarding-questions.ts';

/** What a learner answered, as it was given. What the engine uses is projected to `user_profiles` (KB 03 §1). */
export const onboardingAnswers = pgTable(
  'onboarding_answers',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    questionKey: text('question_key')
      .notNull()
      .references(() => onboardingQuestions.key),
    /** Chosen options, or one text, date or time. Empty when an optional question was skipped. */
    values: text('values').array().notNull(),
    answeredAt: timestamp('answered_at', { withTimezone: true }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.questionKey] })],
);

export type OnboardingAnswer = typeof onboardingAnswers.$inferSelect;
export type NewOnboardingAnswer = typeof onboardingAnswers.$inferInsert;
