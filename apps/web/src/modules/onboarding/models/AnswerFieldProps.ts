import type { OnboardingQuestionResponse } from '@unblock/contracts/onboarding/onboarding';

/** What every answer component receives. */
export type AnswerFieldProps = {
  question: OnboardingQuestionResponse;
  values: string[];
  onChange: (values: string[]) => void;
  /** Id of the text that explains what is wrong, when there is one */
  errorId: string | undefined;
};
