import type { AuditLogQuery } from '@unblock/contracts/admin/audit-entry';
import type { Route } from 'next';

import { routes } from '@/shared/constants/routes';

/** Address of a page of the log with its filter, so it can be shared and reloaded. */
export function buildAuditPath({ page, actorId }: Pick<AuditLogQuery, 'page' | 'actorId'>): Route {
  const query = new URLSearchParams({
    ...(actorId !== undefined && { actorId }),
    ...(page > 1 && { page: page.toString() }),
  }).toString();

  return query === '' ? routes.audit() : `${routes.audit()}?${query}`;
}
