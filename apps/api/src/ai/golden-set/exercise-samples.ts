import { readFile } from 'node:fs/promises';

import { z } from 'zod';

import {
  exerciseGenerateInputSchema,
  type ExerciseGenerateInput,
} from '@/ai/capabilities/exercise-generate/exercise-generate.schemas';

import { levelDescriptions } from './level-descriptions.ts';

const sampleSchema = z.looseObject({ level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1']) });

/** Twelve exercises to generate and review by hand: four per type, at different levels. */
export async function loadExerciseSamples(): Promise<ExerciseGenerateInput[]> {
  const file = new URL('./cases/exercise.generate/samples.json', import.meta.url);
  const samples = z.array(sampleSchema).parse(JSON.parse(await readFile(file, 'utf8')));

  return samples.map(({ level, ...sample }) =>
    exerciseGenerateInputSchema.parse({ ...sample, levelDescription: levelDescriptions[level] }),
  );
}
