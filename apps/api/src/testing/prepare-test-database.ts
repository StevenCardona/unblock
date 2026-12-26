import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite-pgvector';
import { migrationsFolder } from '@unblock/db/migrations-folder';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  // Vitest declares it as an interface, and only an interface can extend it
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  export interface ProvidedContext {
    migratedDatabaseFile: string;
  }
}

/** Creates one migrated Postgres per test run. Each test file loads its own copy, which is much faster. */
export async function setup(project: TestProject): Promise<() => Promise<void>> {
  const pglite = new PGlite({ extensions: { vector } });
  await migrate(drizzle({ client: pglite }), { migrationsFolder });

  const migratedDatabase = await pglite.dumpDataDir('none');
  await pglite.close();

  const folder = await mkdtemp(path.join(tmpdir(), 'unblock-test-database-'));
  const migratedDatabaseFile = path.join(folder, 'migrated.tar');
  await writeFile(migratedDatabaseFile, Buffer.from(await migratedDatabase.arrayBuffer()));
  project.provide('migratedDatabaseFile', migratedDatabaseFile);

  return () => rm(folder, { recursive: true });
}
