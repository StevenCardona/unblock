import { queryOptions } from '@tanstack/react-query';

import { getAvatar } from '@/modules/avatar/apis/avatarApi';
import type { ApiClient } from '@/shared/api/ApiClient';

/** Shared by the pages, which prefetch it, and the screens. */
export function avatarQueryOptions(apiClient: ApiClient) {
  return queryOptions({ queryKey: ['me', 'avatar'], queryFn: () => getAvatar(apiClient) });
}
