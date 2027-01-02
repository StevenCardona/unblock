import { createDatabase, type Database } from '@unblock/db/client';

import { createAdapterRegistry } from '@/ai/adapters/adapter-registry';
import { AiGateway } from '@/ai/ai-gateway';
import type { Env } from '@/env';
import { createEmailSender, type EmailSender } from '@/infrastructure/email/email-sender';
import { AuthService } from '@/modules/auth/auth.service';
import { EntitlementsService } from '@/modules/entitlements/entitlements.service';
import type { ServerState } from '@/shared/http/graceful-shutdown';
import { createRateLimitPolicies, type RateLimitPolicies } from '@/shared/http/rate-limit-policies';
import { createLogger, type Logger } from '@/shared/logger';
import { SettingsService } from '@/shared/settings/settings.service';
import { systemClock, type Clock } from '@/shared/time/clock';

export type { DatabaseExecutor } from '@unblock/db/client';

/** Services shared by the whole process, built once and passed by hand. */
export type AppDependencies = {
  database: Database;
  closeDatabase: () => Promise<void>;
  clock: Clock;
  settings: SettingsService;
  entitlements: EntitlementsService;
  rateLimitPolicies: RateLimitPolicies;
  ai: AiGateway;
  emailSender: EmailSender;
  auth: AuthService;
  /** Address of the panel, for the links of its emails. */
  adminOrigin: string;
  logger: Logger;
  serverState: ServerState;
};

export function createAppDependencies(env: Env): AppDependencies {
  const logger = createLogger(env.NODE_ENV === 'development' ? 'debug' : 'info');
  const { database, closeDatabase } = createDatabase(env.DATABASE_URL, (error) => {
    logger.warn({ err: error }, 'idle database connection lost');
  });
  const settings = new SettingsService({ database, clock: systemClock });
  const emailSender = createEmailSender(env);
  const authConfig = {
    secret: env.BETTER_AUTH_SECRET,
    webOrigin: env.WEB_ORIGIN,
    adminOrigin: env.ADMIN_ORIGIN,
    isProduction: env.NODE_ENV === 'production',
    refusesLeakedPasswords: true,
  };

  return {
    database,
    closeDatabase,
    clock: systemClock,
    settings,
    entitlements: new EntitlementsService({ database, clock: systemClock }),
    rateLimitPolicies: createRateLimitPolicies(settings),
    ai: new AiGateway({ database, settings, clock: systemClock, adapters: createAdapterRegistry(env) }),
    emailSender,
    auth: new AuthService({ database, clock: systemClock, settings, emailSender, logger }, authConfig),
    adminOrigin: env.ADMIN_ORIGIN,
    logger,
    serverState: { isDraining: false },
  };
}
