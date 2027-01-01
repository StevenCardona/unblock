import { z } from 'zod';

export const onboardingErrorCodeSchema = z.enum([
  'onboarding.required',
  'onboarding.step_not_found',
  'onboarding.completed',
  'onboarding.incomplete',
  'onboarding.underage',
]);

export type OnboardingErrorCode = z.infer<typeof onboardingErrorCodeSchema>;
