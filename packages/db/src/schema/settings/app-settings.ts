import { jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

/** Configurable numbers of the product (data.md §6). `updated_by` is set once an admin edits the row. */
export const appSettings = pgTable('app_settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull(),
  group: text('group').notNull(),
  description: text('description').notNull(),
  updatedBy: uuid('updated_by'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type AppSetting = typeof appSettings.$inferSelect;
export type NewAppSetting = typeof appSettings.$inferInsert;
