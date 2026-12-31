import { sql } from 'drizzle-orm';

import type { DatabaseExecutor } from '@unblock/db/client';
import { appSettings, type NewAppSetting } from '@unblock/db/schema/settings/app-settings';

type AppSettingSeed = Pick<NewAppSetting, 'key' | 'value' | 'group' | 'description'>;

export const appSettingSeeds: readonly AppSettingSeed[] = [
  // security.md §2: maximum of requests per window; the windows live in rate-limit-policies.ts (D-71)
  rateLimitSeed('auth', 10, 'Sign-in, sign-up, codes and password reset, per 15 minutes'),
  rateLimitSeed('ai', 10, 'AI generation and grading, per minute'),
  rateLimitSeed('uploads', 30, 'Upload URLs, per minute'),
  rateLimitSeed('writes', 120, 'Requests that change data, per minute'),
  rateLimitSeed('reads', 600, 'Requests that read data, per minute'),
  rateLimitSeed('admin', 300, 'Requests of an admin user, per minute'),
  rateLimitSeed('default', 1200, 'Every API request of one IP address, per minute'),
  // KB 14 §6: technical limits per learner, against abuse
  {
    key: 'ai.generation_calls_per_day',
    value: 120,
    group: 'ai',
    description: 'Exercises that AI generates for one learner in 24 hours',
  },
  {
    key: 'ai.evaluation_calls_per_minute',
    value: 10,
    group: 'ai',
    description: 'Answers that AI grades for one learner in one minute',
  },
  // KB 02 §2.2, §3 and §6
  authSeed('password_min_length', 10, 'Characters a password needs at least'),
  authSeed('code_length', 6, 'Digits of the codes sent by email'),
  authSeed('code_expiry_minutes', 10, 'Minutes a code sent by email is valid'),
  authSeed('code_max_attempts', 5, 'Wrong tries before a code stops working'),
  authSeed('code_resend_seconds', 60, 'Seconds before another code can be sent to the same person'),
  authSeed('lockout_max_failures', 5, 'Wrong passwords or codes in a row that lock an email'),
  authSeed('lockout_minutes', 15, 'Minutes an email stays locked'),
  authSeed('session_days', 30, 'Days a session lasts without being used'),
  authSeed('trusted_device_days', 30, 'Days a remembered device signs in without a code'),
];

/** Inserts or refreshes every setting. A row that an admin edited, or that is already equal, is not touched. */
export async function seedAppSettings(database: DatabaseExecutor): Promise<void> {
  await database
    .insert(appSettings)
    .values([...appSettingSeeds])
    .onConflictDoUpdate({
      target: appSettings.key,
      set: {
        value: sql`excluded.value`,
        group: sql`excluded."group"`,
        description: sql`excluded.description`,
        updatedAt: sql`now()`,
      },
      setWhere: sql`${appSettings.updatedBy} is null
        and (${appSettings.value}, ${appSettings.group}, ${appSettings.description})
          is distinct from (excluded.value, excluded."group", excluded.description)`,
    });
}

function authSeed(name: string, value: number, description: string): AppSettingSeed {
  return { key: `auth.${name}`, value, group: 'auth', description };
}

function rateLimitSeed(policy: string, max: number, description: string): AppSettingSeed {
  return { key: `rate_limit.${policy}.max`, value: max, group: 'rate_limit', description };
}
