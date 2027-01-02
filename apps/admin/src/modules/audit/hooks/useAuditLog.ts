import { useSuspenseQuery } from '@tanstack/react-query';
import type { AuditLogQuery, AuditLogResponse } from '@unblock/contracts/admin/audit-entry';

import { httpClient } from '@/shared/api/httpClient';

import { auditLogQueryOptions } from './auditLogQueryOptions';

export function useAuditLog(query: AuditLogQuery): AuditLogResponse {
  return useSuspenseQuery(auditLogQueryOptions(httpClient, query)).data;
}
