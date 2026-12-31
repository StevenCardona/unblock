import { integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

/**
 * Failed passwords and codes per email (KB 02 §3). It also counts emails without an account, so the answers never
 * tell which ones exist; that is why it keeps a hash and not the email.
 */
export const signInLockouts = pgTable('sign_in_lockouts', {
  emailHash: text('email_hash').primaryKey(),
  failedAttempts: integer('failed_attempts').notNull(),
  lastFailedAt: timestamp('last_failed_at', { withTimezone: true }).notNull(),
  lockedUntil: timestamp('locked_until', { withTimezone: true }),
});
