import { boolean, integer, pgEnum, pgTable, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { featureKey, features } from './features.ts';
import { plans } from './plans.ts';

export const usagePeriod = pgEnum('usage_period', ['day', 'month', 'lifetime']);

/** What a plan gives of a feature. A feature without a row here is not in the plan. */
export const planFeatures = pgTable(
  'plan_features',
  {
    planKey: text('plan_key')
      .notNull()
      .references(() => plans.key),
    featureKey: featureKey('feature_key')
      .notNull()
      .references(() => features.key),
    enabled: boolean('enabled').notNull(),
    /** Null is unlimited. */
    limitValue: integer('limit_value'),
    /** When the use starts again from zero. Null for what is not counted: a yes or no, or a maximum to hold. */
    period: usagePeriod('period'),
    updatedBy: uuid('updated_by'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.planKey, table.featureKey] })],
);

export type PlanFeature = typeof planFeatures.$inferSelect;
export type NewPlanFeature = typeof planFeatures.$inferInsert;
