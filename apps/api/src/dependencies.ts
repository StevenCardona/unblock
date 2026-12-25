import type { Env } from '@/env';
import type { ServerState } from '@/shared/http/graceful-shutdown';
import { createLogger, type Logger } from '@/shared/logger';

/** Services shared by the whole process, built once and passed by hand. */
export type AppDependencies = {
  logger: Logger;
  serverState: ServerState;
};

export function createAppDependencies(env: Env): AppDependencies {
  const logLevel = env.NODE_ENV === 'development' ? 'debug' : 'info';

  return {
    logger: createLogger(logLevel),
    serverState: { isDraining: false },
  };
}
