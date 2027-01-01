import { integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { contentStatus } from './seasons.ts';
import { worldGuides } from './world-guides.ts';

/** Advice about soft skills at work, never about code (KB 06 §6). */
export const tips = pgTable('tips', {
  /** Such as `daily-standup.1`. */
  key: text('key').primaryKey(),
  themeKey: text('theme_key')
    .notNull()
    .references(() => worldGuides.themeKey),
  /** Values of the onboarding question `role`. Null is everyone. */
  roles: text('roles').array(),
  /** From 0 (student) to 4 (lead), both included (KB 06 §5). */
  seniorityMin: integer('seniority_min').notNull(),
  seniorityMax: integer('seniority_max').notNull(),
  textEs: text('text_es').notNull(),
  textEn: text('text_en').notNull(),
  status: contentStatus('status').notNull(),
  updatedBy: uuid('updated_by'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type Tip = typeof tips.$inferSelect;
export type NewTip = typeof tips.$inferInsert;
