import { pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const errorGroup = pgEnum('error_group', [
  'grammar',
  'vocabulary',
  'writing',
  'pronunciation',
  'comprehension',
  'discourse',
]);

/** Fixed taxonomy for every correction of the AI (KB 07 §3). */
export const errorCategories = pgTable('error_categories', {
  key: text('key').primaryKey(),
  group: errorGroup('group').notNull(),
  nameEs: text('name_es').notNull(),
  nameEn: text('name_en').notNull(),
  updatedBy: uuid('updated_by'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type ErrorCategory = typeof errorCategories.$inferSelect;
export type NewErrorCategory = typeof errorCategories.$inferInsert;
