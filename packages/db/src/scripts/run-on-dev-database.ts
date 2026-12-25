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
    // Drizzle wraps the driver error, which is the one that explains the failure
    const failure = error instanceof Error ? (error.cause ?? error) : error;
    const reason = failure instanceof Error ? failure.message : 'unknown error';

    process.stderr.write(`${name}: ${reason}\n`);
  }
}
