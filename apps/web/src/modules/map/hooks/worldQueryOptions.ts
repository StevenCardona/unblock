import { queryOptions } from '@tanstack/react-query';

import { getWorld } from '@/modules/map/apis/mapApi';
import type { ApiClient } from '@/shared/api/ApiClient';

/** Shared by the page, which prefetches it, and the screen. */
export function worldQueryOptions(apiClient: ApiClient, worldKey: string) {
  return queryOptions({ queryKey: ['worlds', worldKey], queryFn: () => getWorld(apiClient, worldKey) });
}
