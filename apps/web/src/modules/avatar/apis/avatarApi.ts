import type { AvatarConfig, AvatarResponse } from '@unblock/contracts/avatar/avatar';

import type { ApiClient } from '@/shared/api/ApiClient';
import { httpClient } from '@/shared/api/httpClient';

export function getAvatar(apiClient: ApiClient): Promise<AvatarResponse> {
  return apiClient.get('/api/me/avatar');
}

export function saveAvatar(config: AvatarConfig): Promise<AvatarResponse> {
  return httpClient.put('/api/me/avatar', { config });
}
