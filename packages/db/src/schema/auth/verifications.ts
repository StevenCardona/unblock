import { index, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

import { primaryId } from '../primary-id.ts';

/** Short-lived values of Better Auth: hashed codes, pending second factors and trusted devices. */
export const verifications = pgTable(
  'verification',
  {
    id: primaryId(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('verification_identifier_index').on(table.identifier)],
);
