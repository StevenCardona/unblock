import type { z } from 'zod';

import type { SettingKey } from '@/shared/settings/setting-definitions';

/** What a learner may use: at most the value of the setting inside the last `windowMs`. */
export type AiUsageLimit = { settingKey: SettingKey; windowMs: number };

/** One thing the product asks of AI. Model, temperature and timeout are not here: they belong to its route. */
export type Capability<Input, Output> = {
  inputSchema: z.ZodType<Input>;
  buildOutputSchema: (input: Input) => z.ZodType<Output>;
  selectPromptKey: (input: Input) => string;
  buildPromptVariables: (input: Input) => Record<string, string>;
  usageLimit: AiUsageLimit;
};
