import type { Capability } from '@/ai/capabilities/capability';

import {
  exerciseContentSchemas,
  exerciseGenerateInputSchema,
  type ExerciseGenerateInput,
  type ExerciseGenerateOutput,
} from './exercise-generate.schemas.ts';

const promptKeys = {
  READING_COMPREHENSION: 'exercise.generate.reading-comprehension',
  LISTEN_CHOICE: 'exercise.generate.listen-choice',
  WRITE_TASK: 'exercise.generate.write-task',
};

/** Writes one exercise for the shared pool, so its input never carries personal data (prompts.md §4). */
export const exerciseGenerateCapability: Capability<ExerciseGenerateInput, ExerciseGenerateOutput> = {
  inputSchema: exerciseGenerateInputSchema,
  buildOutputSchema: ({ type }) => exerciseContentSchemas[type],
  selectPromptKey: ({ type }) => promptKeys[type],
  buildPromptVariables: (input) => ({
    sublevelLabel: input.sublevelLabel,
    levelDescription: input.levelDescription,
    role: input.role,
    worldTitle: input.worldTitle,
    scenario: input.scenario,
    objective: input.objective,
    targetErrors: input.targetErrors.join(', '),
    minWords: input.minWords.toString(),
    maxWords: input.maxWords.toString(),
    ...(input.type === 'LISTEN_CHOICE' && { accent: input.accent }),
  }),
  usageLimit: { settingKey: 'ai.generation_calls_per_day', windowMs: 24 * 60 * 60_000 },
};
