import { z } from 'zod';

import { cefrLevelSchema } from '../common/cefr-level.ts';
import { lockReasonSchema } from './lock-reason.ts';

export const worldParamsSchema = z.object({ worldKey: z.string().max(60) });

/** A world of the learner's season, in their language (KB 06 §1, §3). */
export const worldSchema = z.object({
  key: z.string(),
  name: z.string(),
  description: z.string(),
  illustrationKey: z.string(),
  cefrLevel: cefrLevelSchema,
  /** Place in the order of this learner, from 1. */
  position: z.int(),
  worldsCount: z.int(),
  lockReason: lockReasonSchema.nullable(),
  guide: z.object({
    name: z.string(),
    jobRole: z.string(),
    illustrationKey: z.string(),
    introLine: z.string(),
  }),
  stages: z.array(
    z.object({
      id: z.uuid(),
      title: z.string(),
      isFinalChallenge: z.boolean(),
      lockReason: lockReasonSchema.nullable(),
    }),
  ),
});

export type WorldResponse = z.infer<typeof worldSchema>;
