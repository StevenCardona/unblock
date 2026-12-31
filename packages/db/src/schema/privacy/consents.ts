import { boolean, index, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { users } from '../auth/users.ts';
import { primaryId } from '../primary-id.ts';

export const consentType = pgEnum('consent_type', ['terms', 'privacy', 'adult_declaration']);

/** What each person accepted, when and from where (KB 13 §2). Rows are only added, never changed. */
export const consents = pgTable(
  'consents',
  {
    id: primaryId(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    type: consentType('type').notNull(),
    /** Version of the legal document; null when the consent has no document (the age declaration). */
    version: text('version'),
    granted: boolean('granted').notNull(),
    ip: text('ip'),
    userAgent: text('user_agent'),
    grantedAt: timestamp('granted_at', { withTimezone: true }).notNull(),
  },
  (table) => [index('consents_user_index').on(table.userId)],
);

export type NewConsent = typeof consents.$inferInsert;
