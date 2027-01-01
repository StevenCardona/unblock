import { jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

type GuideMoment =
  'worldIntro' | 'stageStart' | 'stagePassed' | 'stageFailed' | 'finalChallenge' | 'worldCompleted' | 'welcomeBack';

export type GuideBaseLines = Record<GuideMoment, { es: string; en: string }>;

/** The character of each world theme. It keeps its name in every season (KB 06 §3). */
export const worldGuides = pgTable('world_guides', {
  themeKey: text('theme_key').primaryKey(),
  name: text('name').notNull(),
  jobRole: text('job_role').notNull(),
  /** For the AI that personalises the lines. */
  personality: text('personality').notNull(),
  /** Name of its image, without extension. */
  illustrationKey: text('illustration_key').notNull(),
  /** What it says in each moment, two sentences at most. */
  baseLines: jsonb('base_lines').$type<GuideBaseLines>().notNull(),
  updatedBy: uuid('updated_by'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type WorldGuide = typeof worldGuides.$inferSelect;
export type NewWorldGuide = typeof worldGuides.$inferInsert;
