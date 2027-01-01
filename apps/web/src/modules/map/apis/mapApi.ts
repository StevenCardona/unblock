import type { SeasonMapResponse } from '@unblock/contracts/curriculum/season-map';
import type { WorldResponse } from '@unblock/contracts/curriculum/world';

import type { ApiClient } from '@/shared/api/ApiClient';

export function getSeasonMap(apiClient: ApiClient): Promise<SeasonMapResponse> {
  return apiClient.get('/api/map');
}

export function getWorld(apiClient: ApiClient, worldKey: string): Promise<WorldResponse> {
  return apiClient.get(`/api/worlds/${encodeURIComponent(worldKey)}`);
}
