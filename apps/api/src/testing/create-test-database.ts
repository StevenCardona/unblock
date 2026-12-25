import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite-pgvector';
import type { Database } from '@unblock/db/client';
import { migrationsFolder } from '@unblock/db/migrations-folder';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';

export type TestDatabase = { database: Database; pglite: PGlite };

/** A real Postgres in this process, with every migration applied and no data. */
export async function createTestDatabase(): Promise<TestDatabase> {
  const pglite = new PGlite({ extensions: { vector } });
  const database = drizzle({ client: pglite });

  await migrate(database, { migrationsFolder });

  // Same Postgres and same query builder; only the type of the driver differs
  return { database: database as unknown as Database, pglite };
}
