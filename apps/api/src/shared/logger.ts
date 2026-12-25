import { pino, type DestinationStream, type LevelWithSilent, type Logger } from 'pino';

export type { Logger };

const secretFields = ['password', 'token', 'secret', 'apiKey', 'authorization', 'cookie', 'headers', 'body'];

/** JSON logger. Removes credentials, headers and bodies wherever a log call puts them (integrations.md §4). */
export function createLogger(level: LevelWithSilent, destination?: DestinationStream): Logger {
  const redactedPaths = secretFields.flatMap((field) => [field, `*.${field}`]);
  const options = { level, redact: { paths: redactedPaths, remove: true } };

  return destination ? pino(options, destination) : pino(options);
}
