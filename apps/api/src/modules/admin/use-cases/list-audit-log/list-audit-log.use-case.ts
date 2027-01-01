import type { AuditLogQuery, AuditLogResponse } from '@unblock/contracts/admin/audit-entry';

import type { AppDependencies } from '@/dependencies';
import { AuditLogRepository } from '@/modules/admin/repositories/audit-log.repository';

/** A page of the changes made from the panel, newest first. */
export class ListAuditLogUseCase {
  constructor(private readonly dependencies: Pick<AppDependencies, 'database'>) {}

  async execute(query: AuditLogQuery): Promise<AuditLogResponse> {
    const { entries, total } = await new AuditLogRepository(this.dependencies.database).findPage(query);

    return {
      items: entries.map((entry) => ({ ...entry, createdAt: entry.createdAt.toISOString() })),
      page: query.page,
      pageSize: query.pageSize,
      total,
    };
  }
}
