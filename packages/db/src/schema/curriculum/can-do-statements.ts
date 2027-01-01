import { integer, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { worldGuides } from './world-guides.ts';

export const skill = pgEnum('skill', ['L', 'S', 'R', 'W']);

/** What a learner can do at a sublevel, in one skill and one world theme (KB 04 §2.1). */
export const canDoStatements = pgTable('can_do_statements', {
  /** Such as `daily-standup.S.5`. */
  key: text('key').primaryKey(),
  themeKey: text('theme_key')
    .notNull()
    .references(() => worldGuides.themeKey),
  skill: skill('skill').notNull(),
  /** From 1 (A1.1) to 15 (C1.3). */
  sublevel: integer('sublevel').notNull(),
  textEs: text('text_es').notNull(),
  textEn: text('text_en').notNull(),
  updatedBy: uuid('updated_by'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type CanDoStatement = typeof canDoStatements.$inferSelect;
export type NewCanDoStatement = typeof canDoStatements.$inferInsert;
