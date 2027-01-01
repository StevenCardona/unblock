import { boolean, integer, pgTable, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core';

import { primaryId } from '../primary-id.ts';
import { contentStatus } from './seasons.ts';
import { worlds } from './worlds.ts';

/** A lesson of a world, or its final challenge (KB 06 §1). */
export const stages = pgTable(
  'stages',
  {
    id: primaryId(),
    worldId: uuid('world_id')
      .notNull()
      .references(() => worlds.id, { onDelete: 'cascade' }),
    sortOrder: integer('sort_order').notNull(),
    titleEs: text('title_es').notNull(),
    titleEn: text('title_en').notNull(),
    /** Keys of `can_do_statements`. */
    canDoKeys: text('can_do_keys').array().notNull(),
    isFinalChallenge: boolean('is_final_challenge').notNull(),
    status: contentStatus('status').notNull(),
    updatedBy: uuid('updated_by'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique('stages_world_id_sort_order_unique').on(table.worldId, table.sortOrder)],
);

export type Stage = typeof stages.$inferSelect;
export type NewStage = typeof stages.$inferInsert;
