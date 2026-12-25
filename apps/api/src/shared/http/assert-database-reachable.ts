import { sql } from 'drizzle-orm';

import type { AppDependencies } from '@/dependencies';
import { AppError } from '@/shared/errors/app-error';

/** Throws 503 when the database does not answer. */
export async function assertDatabaseReachable({
  database,
  logger,
}: Pick<AppDependencies, 'database' | 'logger'>): Promise<void> {
  try {
    await database.execute(sql`select 1`);
  } catch (error) {
    logger.error({ err: error }, 'database unreachable');
    throw new AppError(503, 'server.unavailable');
  }
}
