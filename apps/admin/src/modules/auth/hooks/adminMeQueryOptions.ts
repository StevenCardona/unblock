import { queryOptions } from '@tanstack/react-query';

import { getAdminMe } from '@/modules/auth/apis/authApi';
import type { ApiClient } from '@/shared/api/ApiClient';

/** Who is using the panel. Shared by the server, which reads it in the layouts, and the browser. */
export function adminMeQueryOptions(apiClient: ApiClient) {
  return queryOptions({ queryKey: ['auth', 'me'], queryFn: () => getAdminMe(apiClient) });
}
