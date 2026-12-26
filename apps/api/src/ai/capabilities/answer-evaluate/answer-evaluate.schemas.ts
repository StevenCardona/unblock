import { z } from 'zod';

const nonEmptyText = z.string().trim().min(1);

export const answerEvaluateInputSchema = z.object({
  sublevelLabel: nonEmptyText,
  levelDescription: nonEmptyText,
  task: z.object({
    channel: nonEmptyText,
    brief: nonEmptyText,
    requiredPoints: z.array(nonEmptyText).min(1),
    minWords: z.int().min(1),
    maxWords: z.int().min(1),
  }),
  learnerAnswer: nonEmptyText.max(5000),
  rubric: z.array(z.object({ key: nonEmptyText, description: nonEmptyText })).min(1),
  errorCategories: z.array(nonEmptyText).min(1),
  feedbackLanguage: z.enum(['es', 'en']),
});

export type AnswerEvaluateInput = z.infer<typeof answerEvaluateInputSchema>;

/** The model can only return the criteria and the error categories that the input names. */
export function buildAnswerEvaluateOutputSchema({ rubric, errorCategories }: AnswerEvaluateInput) {
  const score = z.int().min(0).max(100);

  return z.object({
    strength: nonEmptyText,
    errors: z
      .array(
        z.object({
          category: z.enum(errorCategories),
          said: nonEmptyText,
          correct: z.string(),
          explanation: nonEmptyText,
        }),
      )
      .max(8),
    correctedVersion: nonEmptyText,
    criteria: z.strictObject(Object.fromEntries(rubric.map(({ key }) => [key, score]))),
  });
}

export type AnswerEvaluateOutput = z.infer<ReturnType<typeof buildAnswerEvaluateOutputSchema>>;
