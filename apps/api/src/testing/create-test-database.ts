import { openAsBlob } from 'node:fs';

import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite-pgvector';
import type { Database } from '@unblock/db/client';
import { drizzle } from 'drizzle-orm/pglite';
import { inject } from 'vitest';

export type TestDatabase = { database: Database; pglite: PGlite };

/** A real Postgres in this process, with every migration applied and no data. */
export async function createTestDatabase(): Promise<TestDatabase> {
  const migratedDatabase = await openAsBlob(inject('migratedDatabaseFile'));
  const pglite = new PGlite({ extensions: { vector }, loadDataDir: migratedDatabase });
  await pglite.waitReady;

  // Same Postgres and same query builder; only the type of the driver differs
  return { database: drizzle({ client: pglite }) as unknown as Database, pglite };
}
