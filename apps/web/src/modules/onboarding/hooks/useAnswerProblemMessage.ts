import type { OnboardingQuestionResponse } from '@unblock/contracts/onboarding/onboarding';
import { useTranslations } from 'next-intl';

/** Friendly text of a problem of `findAnswerProblems`, or of the same codes from the API. */
export function useAnswerProblemMessage(): (question: OnboardingQuestionResponse, code: string) => string {
  const translate = useTranslations('onboarding.problems');

  return ({ type, config }, code) => {
    // Not every type can have every problem, so the key is checked at run time
    const messageKey = `${code}.${type}` as Parameters<typeof translate>[0];

    return translate(translate.has(messageKey) ? messageKey : 'unknown', {
      min: config.min ?? 0,
      max: config.max ?? 0,
    });
  };
}
