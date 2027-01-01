import { queryOptions } from '@tanstack/react-query';

import { getSeasonMap } from '@/modules/map/apis/mapApi';
import type { ApiClient } from '@/shared/api/ApiClient';

/** Shared by the page, which prefetches it, and the screen. */
export function seasonMapQueryOptions(apiClient: ApiClient) {
  return queryOptions({ queryKey: ['map'], queryFn: () => getSeasonMap(apiClient) });
}
