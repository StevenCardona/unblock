import type { OnboardingAnswers, OnboardingQuestionResponse } from '@unblock/contracts/onboarding/onboarding';

const oldestDate = '1900-01-01';

/** Dates on the wrong side of `today`, the learner's day. Every date is a valid `YYYY-MM-DD`, which sorts as text. */
export function findDateProblems(
  questions: Pick<OnboardingQuestionResponse, 'key' | 'config'>[],
  answers: OnboardingAnswers,
  today: string,
): { path: string; code: string }[] {
  return questions.flatMap(({ key, config }) => {
    const date = answers[key]?.[0];

    if (config.dates === null || date === undefined) {
      return [];
    }

    const [earliest, latest] = config.dates === 'past' ? [oldestDate, today] : [today, undefined];

    if (date < earliest) {
      return [{ path: key, code: 'too_small' }];
    }

    return latest !== undefined && date > latest ? [{ path: key, code: 'too_big' }] : [];
  });
}
