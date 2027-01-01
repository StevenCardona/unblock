'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import type { OnboardingResponse } from '@unblock/contracts/onboarding/onboarding';
import { useState } from 'react';

import { OnboardingDone } from '@/modules/onboarding/components/OnboardingDone';
import { OnboardingStep } from '@/modules/onboarding/components/OnboardingStep';
import { ResumeOnboarding } from '@/modules/onboarding/components/ResumeOnboarding';
import { UnderageNotice } from '@/modules/onboarding/components/UnderageNotice';
import { onboardingQueryOptions } from '@/modules/onboarding/hooks/onboardingQueryOptions';
import { useSaveOnboardingStep } from '@/modules/onboarding/hooks/useSaveOnboardingStep';
import { ApiError } from '@/shared/api/ApiError';
import { httpClient } from '@/shared/api/httpClient';

/** The questions after the sign-up, one per screen (KB 03). */
export function OnboardingScreen() {
  const { data: onboarding } = useSuspenseQuery(onboardingQueryOptions(httpClient));
  const saveStep = useSaveOnboardingStep();
  const [stepIndex, setStepIndex] = useState(() => findPendingStepIndex(onboarding));
  const [view, setView] = useState<'resume' | 'questions' | 'done'>(stepIndex === 0 ? 'questions' : 'resume');
  const { steps, timezone } = onboarding;
  const step = steps[stepIndex];
  const name = steps[0]?.questions[0]?.answer?.[0] ?? '';

  if (!step) {
    throw new Error('The onboarding has no questions');
  }
  if (saveStep.error instanceof ApiError && saveStep.error.code === 'onboarding.underage') {
    return <UnderageNotice />;
  }
  if (view === 'done') {
    return <OnboardingDone name={name} />;
  }
  if (view === 'resume') {
    return (
      <ResumeOnboarding
        name={name}
        current={stepIndex + 1}
        total={steps.length}
        onContinue={() => {
          setView('questions');
        }}
      />
    );
  }

  const isLast = stepIndex === steps.length - 1;

  function goBack(): void {
    saveStep.reset();
    setStepIndex(stepIndex - 1);
  }

  return (
    <OnboardingStep
      key={step.step}
      step={step}
      timezone={timezone}
      current={stepIndex + 1}
      total={steps.length}
      isSaving={saveStep.isPending}
      saveError={saveStep.error}
      onBack={stepIndex === 0 ? undefined : goBack}
      onSave={(answers) => {
        saveStep.mutate(
          { step: step.step, answers, isLast },
          {
            onSuccess: () => {
              if (isLast) {
                setView('done');
              } else {
                setStepIndex(stepIndex + 1);
              }
            },
          },
        );
      }}
    />
  );
}

/** With every step answered, the last one: saving it again ends the onboarding. */
function findPendingStepIndex({ steps, currentStep }: OnboardingResponse): number {
  const index = steps.findIndex(({ step }) => step === currentStep);

  return index === -1 ? steps.length - 1 : index;
}
