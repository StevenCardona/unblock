import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

const connectionTimeoutMs = 5000;

export type Database = NodePgDatabase;

type DatabaseTransaction = Parameters<Parameters<Database['transaction']>[0]>[0];

/** The database or an open transaction: a repository works with either (data.md §4). */
export type DatabaseExecutor = Database | DatabaseTransaction;

type DatabaseConnection = {
  database: Database;
  closeDatabase: () => Promise<void>;
};

/**
 * Opens a connection pool. Neon closes idle connections when it suspends and the pool reports it as an error event,
 * which would stop the process if nobody listened.
 */
export function createDatabase(url: string, onIdleConnectionError: (error: Error) => void): DatabaseConnection {
  const pool = new Pool({ connectionString: url, connectionTimeoutMillis: connectionTimeoutMs });

  pool.on('error', onIdleConnectionError);

  return { database: drizzle({ client: pool }), closeDatabase: () => pool.end() };
}
