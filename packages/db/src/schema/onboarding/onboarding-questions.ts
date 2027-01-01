import { integer, jsonb, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const onboardingQuestionType = pgEnum('onboarding_question_type', [
  'single',
  'multi',
  'open',
  'slider',
  'date',
  'time',
  'avatar',
]);

type OnboardingQuestionConfig = {
  isOptional: boolean;
  /** Characters of an `open` answer. */
  min: number | null;
  /** Characters of an `open` answer, or choices of a `multi` one. */
  max: number | null;
  /** Which dates a `date` question accepts. */
  dates: 'past' | 'future' | null;
};

/** The questions after the sign-up (KB 03 §3). Questions with the same step share a screen. */
export const onboardingQuestions = pgTable('onboarding_questions', {
  key: text('key').primaryKey(),
  step: integer('step').notNull(),
  sortOrder: integer('sort_order').notNull(),
  type: onboardingQuestionType('type').notNull(),
  /** Heading of the screen. Only the first question of a step has it. */
  titleEs: text('title_es'),
  titleEn: text('title_en'),
  descriptionEs: text('description_es'),
  descriptionEn: text('description_en'),
  /** Name of the field inside the screen. */
  labelEs: text('label_es').notNull(),
  labelEn: text('label_en').notNull(),
  config: jsonb('config').$type<OnboardingQuestionConfig>().notNull(),
  updatedBy: uuid('updated_by'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type OnboardingQuestion = typeof onboardingQuestions.$inferSelect;
export type NewOnboardingQuestion = typeof onboardingQuestions.$inferInsert;
