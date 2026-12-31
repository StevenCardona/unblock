import { environmentManager, QueryClient } from '@tanstack/react-query';

import { queryDefaults } from '@/shared/constants/queryDefaults';

let browserQueryClient: QueryClient | undefined;

/** A new client per server request, so no learner sees another's data; a single one in the browser. */
export function getQueryClient(): QueryClient {
  if (environmentManager.isServer()) {
    return new QueryClient({ defaultOptions: queryDefaults });
  }

  browserQueryClient ??= new QueryClient({ defaultOptions: queryDefaults });

  return browserQueryClient;
}
