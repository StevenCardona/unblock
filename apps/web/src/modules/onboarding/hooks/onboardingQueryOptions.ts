import { queryOptions } from '@tanstack/react-query';

import { getOnboarding } from '@/modules/onboarding/apis/onboardingApi';
import type { ApiClient } from '@/shared/api/ApiClient';

/** Shared by the page, which prefetches it, and the screen. */
export function onboardingQueryOptions(apiClient: ApiClient) {
  return queryOptions({ queryKey: ['onboarding'], queryFn: () => getOnboarding(apiClient) });
}
