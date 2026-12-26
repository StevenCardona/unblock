import { boolean, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

/** Which provider and model answer each AI capability, and which ones take over when they fail (gateway.md §5). */
export const aiRoutes = pgTable('ai_routes', {
  capability: text('capability').primaryKey(),
  provider: text('provider').notNull(),
  model: text('model').notNull(),
  params: jsonb('params').notNull(),
  fallbackProvider: text('fallback_provider'),
  fallbackModel: text('fallback_model'),
  fallbackParams: jsonb('fallback_params'),
  isEnabled: boolean('is_enabled').notNull().default(true),
  updatedBy: uuid('updated_by'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type AiRouteRow = typeof aiRoutes.$inferSelect;
export type NewAiRouteRow = typeof aiRoutes.$inferInsert;
