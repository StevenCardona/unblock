import { queryOptions } from '@tanstack/react-query';
import type { AuditLogQuery } from '@unblock/contracts/admin/audit-entry';

import { getAuditLog } from '@/modules/audit/apis/auditApi';
import type { ApiClient } from '@/shared/api/ApiClient';

export function auditLogQueryOptions(apiClient: ApiClient, query: AuditLogQuery) {
  return queryOptions({ queryKey: ['audit-log', query], queryFn: () => getAuditLog(apiClient, query) });
}
