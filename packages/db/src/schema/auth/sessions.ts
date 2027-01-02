import { boolean, index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { primaryId } from '../primary-id.ts';
import { users } from './users.ts';

/** Open sessions, written by Better Auth. */
export const sessions = pgTable(
  'session',
  {
    id: primaryId(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    token: text('token').notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    impersonatedBy: uuid('impersonated_by'),
    /** Opened with a code of the authenticator app or a recovery code. The panel accepts no other session. */
    twoFactorVerified: boolean('two_factor_verified').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('session_user_index').on(table.userId)],
);
