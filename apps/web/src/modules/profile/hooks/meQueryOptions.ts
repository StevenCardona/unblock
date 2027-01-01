import { queryOptions } from '@tanstack/react-query';

import { getMe } from '@/modules/profile/apis/meApi';
import type { ApiClient } from '@/shared/api/ApiClient';

/** Who is signed in. Shared by the server, which reads it in the layouts, and the browser. */
export function meQueryOptions(apiClient: ApiClient) {
  return queryOptions({ queryKey: ['profile', 'me'], queryFn: () => getMe(apiClient) });
}
