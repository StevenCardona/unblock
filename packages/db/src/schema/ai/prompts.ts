import { sql } from 'drizzle-orm';
import { boolean, integer, pgTable, text, timestamp, unique, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

import { primaryId } from '../primary-id.ts';

/** Every version of every AI prompt. A version in use is never edited: a change is a new version (prompts.md §1). */
export const prompts = pgTable(
  'prompts',
  {
    id: primaryId(),
    key: text('key').notNull(),
    version: integer('version').notNull(),
    text: text('text').notNull(),
    outputSchemaKey: text('output_schema_key').notNull(),
    suggestedModel: text('suggested_model').notNull(),
    isActive: boolean('is_active').notNull().default(false),
    notes: text('notes'),
    createdBy: uuid('created_by'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('prompts_key_version_unique').on(table.key, table.version),
    uniqueIndex('prompts_one_active_per_key')
      .on(table.key)
      .where(sql`${table.isActive}`),
  ],
);

export type Prompt = typeof prompts.$inferSelect;
export type NewPrompt = typeof prompts.$inferInsert;
