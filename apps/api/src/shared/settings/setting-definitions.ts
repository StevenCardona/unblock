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
};

export type SettingKey = keyof typeof settingDefinitions;

export type SettingValue<Key extends SettingKey> = z.output<(typeof settingDefinitions)[Key]>;
