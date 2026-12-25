import { DrizzleQueryError } from 'drizzle-orm';
import { DatabaseError } from 'pg';
import { stdSerializers } from 'pino';

/**
 * How an error is logged. The message, detail and parameters of a failed query carry the values of the row, which may
 * be personal data, so only the query text and the codes of Postgres are kept (integrations.md §4).
 */
export function serializeError(error: Error): object {
  const query = error instanceof DrizzleQueryError ? error.query : undefined;
  const cause = error instanceof DrizzleQueryError && error.cause ? error.cause : error;

  if (cause instanceof DatabaseError) {
    const { code, table, constraint } = cause;

    return { type: 'DatabaseError', code, table, constraint, query };
  }
  if (cause instanceof DrizzleQueryError) {
    return { type: 'DrizzleQueryError', query };
  }

  return { ...stdSerializers.err(cause), ...(query && { query }) };
}
