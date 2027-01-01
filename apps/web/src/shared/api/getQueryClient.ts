import { environmentManager, MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

import { queryDefaults } from '@/shared/constants/queryDefaults';
import { routes } from '@/shared/constants/routes';

import { ApiError } from './ApiError';

let browserQueryClient: QueryClient | undefined;

/** A new client per server request, so no learner sees another's data; a single one in the browser. */
export function getQueryClient(): QueryClient {
  if (environmentManager.isServer()) {
    return new QueryClient({ defaultOptions: queryDefaults });
  }

  browserQueryClient ??= new QueryClient({
    defaultOptions: queryDefaults,
    queryCache: new QueryCache({ onError: openSignInWhenSessionEnded }),
    mutationCache: new MutationCache({ onError: openSignInWhenSessionEnded }),
  });

  return browserQueryClient;
}

function openSignInWhenSessionEnded(error: Error): void {
  if (error instanceof ApiError && error.code === 'auth.unauthenticated') {
    // A full page load, so nothing of the closed session stays in memory
    window.location.assign(routes.signIn());
  }
}
