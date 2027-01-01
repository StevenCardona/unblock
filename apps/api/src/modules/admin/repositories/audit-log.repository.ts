import type { DatabaseExecutor } from '@unblock/db/client';
import { auditLog, type NewAuditEntry } from '@unblock/db/schema/admin/audit-log';
import { users } from '@unblock/db/schema/auth/users';
import { count, desc, eq } from 'drizzle-orm';

type AuditLogPage = { page: number; pageSize: number; actorId?: string | undefined };

export class AuditLogRepository {
  constructor(private readonly executor: DatabaseExecutor) {}

  async insert(entry: NewAuditEntry): Promise<void> {
    await this.executor.insert(auditLog).values(entry);
  }

  /** Newest first. */
  async findPage({ page, pageSize, actorId }: AuditLogPage) {
    const condition = actorId === undefined ? undefined : eq(auditLog.actorId, actorId);
    const entries = await this.executor
      .select({
        id: auditLog.id,
        createdAt: auditLog.createdAt,
        actorName: users.name,
        action: auditLog.action,
        entity: auditLog.entity,
        entityId: auditLog.entityId,
        before: auditLog.before,
        after: auditLog.after,
        reason: auditLog.reason,
      })
      .from(auditLog)
      .leftJoin(users, eq(users.id, auditLog.actorId))
      .where(condition)
      .orderBy(desc(auditLog.createdAt), desc(auditLog.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize);
    const [counted] = await this.executor.select({ total: count() }).from(auditLog).where(condition);

    return { entries, total: counted?.total ?? 0 };
  }
}
