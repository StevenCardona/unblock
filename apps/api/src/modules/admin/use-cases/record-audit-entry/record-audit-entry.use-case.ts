import type { AppDependencies, DatabaseExecutor } from '@/dependencies';
import { AuditLogRepository } from '@/modules/admin/repositories/audit-log.repository';

type AuditValues = Record<string, unknown>;

type AuditEntry = {
  actorId: string | null;
  requestId: string | null;
  /** `<entity>.<past verb>`, for example `admin.created`. */
  action: string;
  entity: string;
  entityId: string;
  before: AuditValues | null;
  after: AuditValues | null;
  /** For the actions that ask for one (KB 11 §1). */
  reason?: string;
};

/** Writes a change of the panel in the audit log. It takes the transaction of the change, so both exist or none does. */
export class RecordAuditEntryUseCase {
  constructor(private readonly dependencies: Pick<AppDependencies, 'clock'>) {}

  async execute(entry: AuditEntry, tx: DatabaseExecutor): Promise<void> {
    await new AuditLogRepository(tx).insert({ ...entry, createdAt: this.dependencies.clock.now() });
  }
}
