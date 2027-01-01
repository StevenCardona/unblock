import { date, integer, jsonb, pgEnum, pgTable, text, time, timestamp, uuid } from 'drizzle-orm/pg-core';

import { users } from '../auth/users.ts';

export const accountStatus = pgEnum('account_status', ['active', 'blocked', 'deletion_pending']);
export const uiLanguage = pgEnum('ui_language', ['es', 'en']);

type PerSkill = Record<'L' | 'S' | 'R' | 'W', number>;

/** The learner behind a user, and how far they are in the journey. One row per user, created at sign-up. */
export const userProfiles = pgTable('user_profiles', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  displayName: text('display_name'),
  birthDate: date('birth_date', { mode: 'string' }),
  /** ISO code, or `other`. */
  country: text('country'),
  role: text('role'),
  seniority: text('seniority'),
  stack: text('stack').array(),
  goals: text('goals').array(),
  contexts: text('contexts').array(),
  struggles: text('struggles').array(),
  speakingFeeling: text('speaking_feeling'),
  /** From 1 to 5 in each skill, as the learner sees it. */
  selfLevel: jsonb('self_level').$type<PerSkill>(),
  /** Sublevel (1–15) where the placement test starts in each skill. */
  initialSublevels: jsonb('initial_sublevels').$type<PerSkill>(),
  targetReason: text('target_reason'),
  targetDate: date('target_date', { mode: 'string' }),
  dailyMinutes: integer('daily_minutes'),
  /** In the timezone of the learner. */
  reminderTime: time('reminder_time', { precision: 0 }),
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
