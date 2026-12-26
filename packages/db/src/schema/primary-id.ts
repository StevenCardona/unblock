import { randomUUIDv7 } from 'node:crypto';

import { uuid } from 'drizzle-orm/pg-core';

/** Primary key generated in the app as UUID v7: ids sort by creation time (data.md §2). */
export function primaryId() {
  return uuid('id')
    .primaryKey()
    .$defaultFn(() => randomUUIDv7());
}
