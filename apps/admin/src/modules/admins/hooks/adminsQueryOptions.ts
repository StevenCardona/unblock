import { queryOptions } from '@tanstack/react-query';

import { getAdmins } from '@/modules/admins/apis/adminsApi';
import type { ApiClient } from '@/shared/api/ApiClient';

export function adminsQueryOptions(apiClient: ApiClient) {
  return queryOptions({ queryKey: ['admins'], queryFn: () => getAdmins(apiClient) });
}
