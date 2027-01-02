import type { AuditLogQuery, AuditLogResponse } from '@unblock/contracts/admin/audit-entry';

import type { ApiClient } from '@/shared/api/ApiClient';

export function getAuditLog(
  apiClient: ApiClient,
  { page, pageSize, actorId }: AuditLogQuery,
): Promise<AuditLogResponse> {
  const query = new URLSearchParams({
    page: page.toString(),
    pageSize: pageSize.toString(),
    ...(actorId !== undefined && { actorId }),
  });

  return apiClient.get(`/api/admin/audit-log?${query.toString()}`);
}
