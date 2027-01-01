import { pgEnum, pgTable, timestamp, uuid } from 'drizzle-orm/pg-core';

export const cefrLevel = pgEnum('cefr_level', ['A1', 'A2', 'B1', 'B2', 'C1']);
/** Learners only see what is published. */
export const contentStatus = pgEnum('content_status', ['draft', 'published']);

/** One season per level of the map (KB 06 §1). */
export const seasons = pgTable('seasons', {
  cefrLevel: cefrLevel('cefr_level').primaryKey(),
  status: contentStatus('status').notNull(),
  updatedBy: uuid('updated_by'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type Season = typeof seasons.$inferSelect;
export type NewSeason = typeof seasons.$inferInsert;
