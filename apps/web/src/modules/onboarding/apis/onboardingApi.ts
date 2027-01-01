import type { OnboardingAnswers, OnboardingResponse } from '@unblock/contracts/onboarding/onboarding';

import type { ApiClient } from '@/shared/api/ApiClient';
import { httpClient } from '@/shared/api/httpClient';

export function getOnboarding(apiClient: ApiClient): Promise<OnboardingResponse> {
  return apiClient.get('/api/onboarding');
}

export function saveOnboardingStep(step: number, answers: OnboardingAnswers): Promise<OnboardingResponse> {
  return httpClient.put(`/api/onboarding/steps/${step.toString()}`, { answers });
}

export function completeOnboarding(): Promise<void> {
  return httpClient.post('/api/onboarding/complete');
}
