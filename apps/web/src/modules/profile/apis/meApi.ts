import type { Me } from '@unblock/contracts/profile/me';

import type { ApiClient } from '@/shared/api/ApiClient';

export function getMe(apiClient: ApiClient): Promise<Me> {
  return apiClient.get('/api/me');
}
