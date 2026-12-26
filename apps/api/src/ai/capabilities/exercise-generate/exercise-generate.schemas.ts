import { z } from 'zod';

const nonEmptyText = z.string().trim().min(1);

const commonInputShape = {
  sublevelLabel: nonEmptyText,
  levelDescription: nonEmptyText,
  role: nonEmptyText,
  worldTitle: nonEmptyText,
  scenario: nonEmptyText,
  objective: nonEmptyText,
  targetErrors: z.array(nonEmptyText).min(1),
  minWords: z.int().min(1),
  maxWords: z.int().min(1),
};

export const exerciseGenerateInputSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('READING_COMPREHENSION'), ...commonInputShape }),
  z.object({ type: z.literal('LISTEN_CHOICE'), ...commonInputShape, accent: nonEmptyText }),
  z.object({ type: z.literal('WRITE_TASK'), ...commonInputShape }),
]);

export type ExerciseGenerateInput = z.infer<typeof exerciseGenerateInputSchema>;

const choiceQuestionSchema = z
  .object({
    question: nonEmptyText,
    options: z.array(nonEmptyText).min(3).max(4),
    correctOptionIndex: z.int().min(0).max(3),
    explanation: nonEmptyText,
  })
  .refine(({ options, correctOptionIndex }) => correctOptionIndex < options.length, {
    path: ['correctOptionIndex'],
    error: 'There is no option at this position',
  });

/** Basic content per exercise type, enough to judge quality; S16 defines the final one of each template. */
export const exerciseContentSchemas = {
  READING_COMPREHENSION: z.object({
    title: nonEmptyText,
    text: nonEmptyText,
    questions: z.array(choiceQuestionSchema).min(3).max(5),
  }),
  LISTEN_CHOICE: z.object({
    script: z.array(z.object({ speaker: nonEmptyText, line: nonEmptyText })).min(2),
    question: choiceQuestionSchema,
  }),
  WRITE_TASK: z.object({
    channel: z.enum(['slack', 'email', 'ticket', 'pull_request', 'documentation']),
    brief: nonEmptyText,
    requiredPoints: z.array(nonEmptyText).min(2).max(4),
  }),
};

export type ExerciseGenerateOutput = z.infer<(typeof exerciseContentSchemas)[keyof typeof exerciseContentSchemas]>;
