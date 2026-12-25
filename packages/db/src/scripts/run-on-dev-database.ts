import { createDatabase, type Database } from '../client.ts';
import { readDevDatabaseUrl } from './read-dev-database-url.ts';

/** Runs a database script against the dev server and nothing else; a failure ends the process with code 1. */
export async function runOnDevDatabase(name: string, script: (database: Database) => Promise<void>): Promise<void> {
  try {
    const { database, closeDatabase } = createDatabase(readDevDatabaseUrl(process.env), reportError);

    try {
      await script(database);
    } finally {
      await closeDatabase();
    }
    process.stdout.write(`${name}: done\n`);
  } catch (error) {
    reportError(error);
    process.exitCode = 1;
  }

  function reportError(error: unknown): void {
    const reason = error instanceof Error ? error.message : 'unknown error';
    const cause = error instanceof Error && error.cause instanceof Error ? ` (${error.cause.message})` : '';

    process.stderr.write(`${name}: ${reason}${cause}\n`);
  }
}
