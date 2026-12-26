import type { Capability } from '@/ai/capabilities/capability';

import {
  answerEvaluateInputSchema,
  buildAnswerEvaluateOutputSchema,
  type AnswerEvaluateInput,
  type AnswerEvaluateOutput,
} from './answer-evaluate.schemas.ts';

const languageNames = { es: 'Spanish', en: 'English' };

/** Grades an open answer with a rubric. The caller turns the criteria into the final score (grading.md §3). */
export const answerEvaluateCapability: Capability<AnswerEvaluateInput, AnswerEvaluateOutput> = {
  inputSchema: answerEvaluateInputSchema,
  buildOutputSchema: buildAnswerEvaluateOutputSchema,
  selectPromptKey: () => 'answer.evaluate',
  buildPromptVariables: ({ task, rubric, ...input }) => ({
    sublevelLabel: input.sublevelLabel,
    levelDescription: input.levelDescription,
    channel: task.channel,
    brief: task.brief,
    requiredPoints: task.requiredPoints.map((point) => `- ${point}`).join('\n'),
    minWords: task.minWords.toString(),
    maxWords: task.maxWords.toString(),
    rubric: rubric.map(({ key, description }) => `- ${key}: ${description}`).join('\n'),
    errorCategories: input.errorCategories.join(', '),
    feedbackLanguage: languageNames[input.feedbackLanguage],
    learnerAnswer: input.learnerAnswer,
    // Counted here: models count words badly
    answerWords: input.learnerAnswer.trim().split(/\s+/).length.toString(),
  }),
  usageLimit: { settingKey: 'ai.evaluation_calls_per_minute', windowMs: 60_000 },
};
