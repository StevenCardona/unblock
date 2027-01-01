import { jsonb, pgTable, timestamp, uuid } from 'drizzle-orm/pg-core';

import { users } from '../auth/users.ts';

/** The character of a learner (KB 03 §5). Who has no row wears the default one. */
export const avatars = pgTable('avatars', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  /** Option of each piece. The pieces are in `packages/contracts`. */
  config: jsonb('config').$type<Record<string, string>>().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
