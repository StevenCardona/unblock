import { boolean, pgEnum, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

import { primaryId } from '../primary-id.ts';

export const userRole = pgEnum('user_role', ['user', 'super_admin', 'content_editor', 'support', 'analyst']);

/** Who can sign in. Better Auth reads and writes this table and names its columns (auth.md §1). */
export const users = pgTable('user', {
  id: primaryId(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  role: userRole('role').notNull().default('user'),
  banned: boolean('banned').notNull().default(false),
  banReason: text('ban_reason'),
  banExpires: timestamp('ban_expires', { withTimezone: true }),
  twoFactorEnabled: boolean('two_factor_enabled').notNull().default(true),
  /** Written only for the team, when they enter the panel. */
  lastSignInAt: timestamp('last_sign_in_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;
