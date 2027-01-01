import { integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { worldGuides } from './world-guides.ts';

/** The situation of a world theme for one role (KB 06 §5). Only the AI reads it, so it is in English. */
export const roleScenarios = pgTable('role_scenarios', {
  /** Such as `tickets-bugs.qa`. */
  key: text('key').primaryKey(),
  themeKey: text('theme_key')
    .notNull()
    .references(() => worldGuides.themeKey),
  /** A value of the onboarding question `role`. */
  role: text('role').notNull(),
  /** From 0 (basic) to 3. */
  technicalLevel: integer('technical_level').notNull(),
  description: text('description').notNull(),
  updatedBy: uuid('updated_by'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type RoleScenario = typeof roleScenarios.$inferSelect;
export type NewRoleScenario = typeof roleScenarios.$inferInsert;
