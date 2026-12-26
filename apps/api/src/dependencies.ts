import { createDatabase, type Database } from '@unblock/db/client';

import { createAdapterRegistry } from '@/ai/adapters/adapter-registry';
import { AiGateway } from '@/ai/ai-gateway';
import type { Env } from '@/env';
import type { ServerState } from '@/shared/http/graceful-shutdown';
import { createRateLimitPolicies, type RateLimitPolicies } from '@/shared/http/rate-limit-policies';
import { createLogger, type Logger } from '@/shared/logger';
import { SettingsService } from '@/shared/settings/settings.service';
import { systemClock, type Clock } from '@/shared/time/clock';

/** Services shared by the whole process, built once and passed by hand. */
export type AppDependencies = {
  database: Database;
  closeDatabase: () => Promise<void>;
  clock: Clock;
  settings: SettingsService;
  rateLimitPolicies: RateLimitPolicies;
  ai: AiGateway;
  logger: Logger;
  serverState: ServerState;
};

export function createAppDependencies(env: Env): AppDependencies {
  const logger = createLogger(env.NODE_ENV === 'development' ? 'debug' : 'info');
  const { database, closeDatabase } = createDatabase(env.DATABASE_URL, (error) => {
    logger.warn({ err: error }, 'idle database connection lost');
  });
  const settings = new SettingsService({ database, clock: systemClock });

  return {
    database,
    closeDatabase,
    clock: systemClock,
    settings,
    rateLimitPolicies: createRateLimitPolicies(settings),
    ai: new AiGateway({ database, settings, clock: systemClock, adapters: createAdapterRegistry(env) }),
    logger,
    serverState: { isDraining: false },
  };
}
