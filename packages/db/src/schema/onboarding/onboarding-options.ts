import { integer, pgTable, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { onboardingQuestions } from './onboarding-questions.ts';

/** What can be chosen in a `single`, `multi` or `slider` question. */
export const onboardingOptions = pgTable(
  'onboarding_options',
  {
    questionKey: text('question_key')
      .notNull()
      .references(() => onboardingQuestions.key),
    value: text('value').notNull(),
    sortOrder: integer('sort_order').notNull(),
    labelEs: text('label_es').notNull(),
    labelEn: text('label_en').notNull(),
    descriptionEs: text('description_es'),
    descriptionEn: text('description_en'),
    /** An emoji. */
    icon: text('icon'),
    /** Roles that see the option. Null is everyone. */
    roles: text('roles').array(),
    updatedBy: uuid('updated_by'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.questionKey, table.value] })],
);

export type OnboardingOption = typeof onboardingOptions.$inferSelect;
export type NewOnboardingOption = typeof onboardingOptions.$inferInsert;
