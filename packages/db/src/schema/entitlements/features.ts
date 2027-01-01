import { pgEnum, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const featureKey = pgEnum('feature_key', [
  'daily_stages',
  'speaking_minutes',
  'placement_retake',
  'advanced_stats',
  'streak_freezes_max',
]);
export const featureType = pgEnum('feature_type', ['boolean', 'quota']);

/** What a plan can include (KB 12 §4). A new feature is a new value of `feature_key` and its seed. */
export const features = pgTable('features', {
  key: featureKey('key').primaryKey(),
  type: featureType('type').notNull(),
  description: text('description').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type Feature = typeof features.$inferSelect;
export type NewFeature = typeof features.$inferInsert;
