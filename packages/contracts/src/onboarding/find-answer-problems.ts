import { z } from 'zod';

import { readAvatarAnswer } from '../avatar/avatar-answer.ts';
import type { OnboardingAnswers, OnboardingQuestionResponse } from './onboarding.ts';

type AnswerProblem = { path: string; code: string };

type AnsweredQuestion = Pick<OnboardingQuestionResponse, 'key' | 'type' | 'config'> & {
  options: readonly { value: string }[];
};

/**
 * What is wrong with the answers of a step (KB 03 §2), with the question key as path. The API refuses them and the web
 * shows the same problems before sending. Dates are compared with today only in the API, which knows the learner's day.
 */
export function findAnswerProblems(questions: AnsweredQuestion[], answers: OnboardingAnswers): AnswerProblem[] {
  const unknownKeys = Object.keys(answers).filter((key) => !questions.some((question) => question.key === key));
  const isStepStarted = questions.some((question) => hasAnswer(answers[question.key]));
  const problems = questions.map((question) => {
    const values = answers[question.key] ?? [];

    if (!hasAnswer(values)) {
      // The optional questions of a step go together: a reason without its date says nothing
      return question.config.isOptional && !isStepStarted ? undefined : { path: question.key, code: 'required' };
    }

    const issue = createAnswerSchema(question).safeParse(values).error?.issues[0];

    return issue && { path: question.key, code: issue.code };
  });

  return [
    ...unknownKeys.map((key) => ({ path: key, code: 'unrecognized_keys' })),
    ...problems.filter((problem) => problem !== undefined),
  ];
}

function hasAnswer(values: string[] | undefined): boolean {
  return values !== undefined && values.length > 0;
}

function createAnswerSchema({ type, config, options }: AnsweredQuestion): z.ZodType<string[]> {
  const optionValue = z.enum(options.map(({ value }) => value));

  switch (type) {
    case 'single':
    case 'slider':
      return z.array(optionValue).max(1);
    case 'multi':
      return z.array(optionValue).max(config.max ?? options.length);
    case 'open':
      return z
        .array(
          z
            .string()
            .min(config.min ?? 1)
            .max(config.max ?? 600),
        )
        .max(1);
    case 'date':
      return z.array(z.iso.date()).max(1);
    case 'time':
      // Hours and minutes, without seconds
      return z.array(z.iso.time({ precision: -1 })).max(1);
    case 'avatar':
      return z.array(z.string()).refine((values) => readAvatarAnswer(values) !== undefined);
  }
}
