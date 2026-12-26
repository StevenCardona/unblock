import { readFile } from 'node:fs/promises';

import { z } from 'zod';

import { levelDescriptions } from './level-descriptions.ts';

const levelSchema = z.enum(Object.keys(levelDescriptions) as (keyof typeof levelDescriptions)[]);

const writeTaskSchema = z.object({
  id: z.string(),
  level: levelSchema,
  sublevelLabel: z.string(),
  channel: z.string(),
  brief: z.string(),
  requiredPoints: z.array(z.string()),
  minWords: z.int(),
  maxWords: z.int(),
  answers: z.array(
    z.object({
      id: z.int(),
      text: z.string(),
      /** 0–100, given before any candidate model saw the text. */
      referenceScore: z.int().min(0).max(100),
      /** `agent` scores are provisional: a person replaces them before learners are graded (D-74). */
      scoredBy: z.enum(['human', 'agent']),
    }),
  ),
});

export type GoldenWriteTask = z.infer<typeof writeTaskSchema>;

/** Answers written by the team, without personal data, with their reference score (evaluation.md §1). */
export async function loadWriteTaskCases(): Promise<GoldenWriteTask[]> {
  const file = new URL('./cases/answer.evaluate/WRITE_TASK.json', import.meta.url);

  return z.array(writeTaskSchema).parse(JSON.parse(await readFile(file, 'utf8')));
}
