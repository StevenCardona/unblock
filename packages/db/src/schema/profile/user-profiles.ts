import { pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { users } from '../auth/users.ts';

export const accountStatus = pgEnum('account_status', ['active', 'blocked', 'deletion_pending']);
export const uiLanguage = pgEnum('ui_language', ['es', 'en']);

/** The learner behind a user, and how far they are in the journey. One row per user, created at sign-up. */
export const userProfiles = pgTable('user_profiles', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  displayName: text('display_name'),
  uiLanguage: uiLanguage('ui_language').notNull(),
  /** IANA name, such as `America/Bogota`: it decides when the learner's day starts. */
  timezone: text('timezone').notNull(),
  accountStatus: accountStatus('account_status').notNull().default('active'),
  onboardingCompletedAt: timestamp('onboarding_completed_at', { withTimezone: true }),
  placementCompletedAt: timestamp('placement_completed_at', { withTimezone: true }),
  deletionRequestedAt: timestamp('deletion_requested_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type UserProfile = typeof userProfiles.$inferSelect;
export type NewUserProfile = typeof userProfiles.$inferInsert;
