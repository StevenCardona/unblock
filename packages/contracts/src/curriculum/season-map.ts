import { z } from 'zod';

import { cefrLevelSchema } from '../common/cefr-level.ts';
import { lockReasonSchema } from './lock-reason.ts';

/** The season of the learner, with its worlds in their order (KB 06 §1). */
export const seasonMapSchema = z.object({
  cefrLevel: cefrLevelSchema,
  /** True until the placement test is done. */
  isExploreMode: z.boolean(),
  worlds: z.array(
    z.object({
      key: z.string(),
      name: z.string(),
      illustrationKey: z.string(),
      lockReason: lockReasonSchema.nullable(),
    }),
  ),
});

export type SeasonMapResponse = z.infer<typeof seasonMapSchema>;
