import { date, integer, pgTable, primaryKey, uuid } from 'drizzle-orm/pg-core';

import { users } from '../auth/users.ts';
import { featureKey, features } from './features.ts';

/** How much of a feature a learner has used in one period. */
export const usageCounters = pgTable(
  'usage_counters',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    featureKey: featureKey('feature_key')
      .notNull()
      .references(() => features.key),
    /** First day of the period, in the learner's timezone. */
    periodStart: date('period_start', { mode: 'string' }).notNull(),
    used: integer('used').notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.featureKey, table.periodStart] })],
);

export type UsageCounter = typeof usageCounters.$inferSelect;
export type NewUsageCounter = typeof usageCounters.$inferInsert;
