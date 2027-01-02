import { index, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { users } from '../auth/users.ts';
import { primaryId } from '../primary-id.ts';

type AuditValues = Record<string, unknown>;

/** Every change made from the panel (KB 11 §1). Rows are only added, never changed. */
export const auditLog = pgTable(
  'audit_log',
  {
    id: primaryId(),
    /** Null when a script made the change. Team accounts are deactivated, never deleted. */
    actorId: uuid('actor_id').references(() => users.id),
    action: text('action').notNull(),
    entity: text('entity').notNull(),
    entityId: text('entity_id').notNull(),
    before: jsonb('before').$type<AuditValues>(),
    after: jsonb('after').$type<AuditValues>(),
    reason: text('reason'),
    requestId: text('request_id'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    index('audit_log_created_index').on(table.createdAt),
    index('audit_log_actor_index').on(table.actorId, table.createdAt),
  ],
);

export type NewAuditEntry = typeof auditLog.$inferInsert;
