import type { DefaultOptions } from '@tanstack/react-query';

import { ApiError } from '@/shared/api/ApiError';

const maxRetries = 2;

/** A 4xx answer will not change by asking again. */
export function shouldRetryQuery(failureCount: number, error: Error): boolean {
  const isRequestRefused = error instanceof ApiError && error.status >= 400 && error.status < 500;

  return !isRequestRefused && failureCount < maxRetries;
}

export const queryDefaults: DefaultOptions = {
  queries: {
    // Data prefetched on the server is not asked for again right after hydration
    staleTime: 30_000,
    retry: shouldRetryQuery,
  },
  mutations: { retry: false },
};
