import { z } from 'zod';

const positiveInteger = z.int().min(1);

/** Every configurable number and its type. Its first value is a seed of `@unblock/db`. */
export const settingDefinitions = {
  'rate_limit.auth.max': positiveInteger,
  'rate_limit.ai.max': positiveInteger,
  'rate_limit.uploads.max': positiveInteger,
  'rate_limit.writes.max': positiveInteger,
  'rate_limit.reads.max': positiveInteger,
  'rate_limit.admin.max': positiveInteger,
  'rate_limit.default.max': positiveInteger,
  'ai.generation_calls_per_day': positiveInteger,
  'ai.evaluation_calls_per_minute': positiveInteger,
  'auth.password_min_length': positiveInteger,
  'auth.code_length': positiveInteger,
  'auth.code_expiry_minutes': positiveInteger,
  'auth.code_max_attempts': positiveInteger,
  'auth.code_resend_seconds': positiveInteger,
  'auth.lockout_max_failures': positiveInteger,
  'auth.lockout_minutes': positiveInteger,
  'auth.session_days': positiveInteger,
  'auth.trusted_device_days': positiveInteger,
};

export type SettingKey = keyof typeof settingDefinitions;

export type SettingValue<Key extends SettingKey> = z.output<(typeof settingDefinitions)[Key]>;
