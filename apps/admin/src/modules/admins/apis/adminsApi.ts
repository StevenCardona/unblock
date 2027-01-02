import type {
  AdminAccount,
  AdminAccountsResponse,
  CreateAdminRequest,
  UpdateAdminRequest,
} from '@unblock/contracts/admin/admin-account';

import type { ApiClient } from '@/shared/api/ApiClient';
import { httpClient } from '@/shared/api/httpClient';

export async function getAdmins(apiClient: ApiClient): Promise<AdminAccount[]> {
  const { items } = await apiClient.get<AdminAccountsResponse>('/api/admin/admins');

  return items;
}

export async function createAdmin(admin: CreateAdminRequest): Promise<void> {
  await httpClient.post('/api/admin/admins', admin);
}

export type AdminChange = { adminId: string; change: UpdateAdminRequest };

export async function updateAdmin({ adminId, change }: AdminChange): Promise<void> {
  await httpClient.patch(`/api/admin/admins/${adminId}`, change);
}
