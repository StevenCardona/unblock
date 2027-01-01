import { integer, pgTable, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core';

import { primaryId } from '../primary-id.ts';
import { cefrLevel, contentStatus, seasons } from './seasons.ts';
import { worldGuides } from './world-guides.ts';

/** A work context inside a season. The same themes come back in every season (KB 06 §1). */
export const worlds = pgTable(
  'worlds',
  {
    id: primaryId(),
    seasonLevel: cefrLevel('season_level')
      .notNull()
      .references(() => seasons.cefrLevel),
    /** Key of KB 06 §2, such as `daily-standup`. It is also the address of the world. */
    themeKey: text('theme_key')
      .notNull()
      .references(() => worldGuides.themeKey),
    /** In English in both languages. */
    name: text('name').notNull(),
    descriptionEs: text('description_es').notNull(),
    descriptionEn: text('description_en').notNull(),
    /** Name of its image, without extension. */
    illustrationKey: text('illustration_key').notNull(),
    /** Before the goals of each learner move it. */
    sortOrder: integer('sort_order').notNull(),
    status: contentStatus('status').notNull(),
    updatedBy: uuid('updated_by'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique('worlds_season_level_theme_key_unique').on(table.seasonLevel, table.themeKey)],
);

export type World = typeof worlds.$inferSelect;
export type NewWorld = typeof worlds.$inferInsert;
