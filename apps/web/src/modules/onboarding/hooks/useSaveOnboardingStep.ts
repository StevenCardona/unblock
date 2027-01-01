import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { OnboardingAnswers } from '@unblock/contracts/onboarding/onboarding';

import { completeOnboarding, saveOnboardingStep } from '@/modules/onboarding/apis/onboardingApi';
import { httpClient } from '@/shared/api/httpClient';

import { onboardingQueryOptions } from './onboardingQueryOptions';

type StepToSave = { step: number; answers: OnboardingAnswers; isLast: boolean };

/** Saves a step. The last one also ends the onboarding, and trying again after a failure is safe. */
export function useSaveOnboardingStep() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ step, answers, isLast }: StepToSave) => {
      const onboarding = await saveOnboardingStep(step, answers);

      if (isLast) {
        await completeOnboarding();
      }

      return onboarding;
    },
    onSuccess: (onboarding) => {
      queryClient.setQueryData(onboardingQueryOptions(httpClient).queryKey, onboarding);
    },
  });
}
