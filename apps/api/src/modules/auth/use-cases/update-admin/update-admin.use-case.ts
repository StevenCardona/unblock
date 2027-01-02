import type { UpdateAdminRequest } from '@unblock/contracts/admin/admin-account';

import type { AppDependencies } from '@/dependencies';
import { RecordAuditEntryUseCase } from '@/modules/admin/use-cases/record-audit-entry/record-audit-entry.use-case';
import { AdminsRepository } from '@/modules/auth/repositories/admins.repository';
import { conflict, notFound } from '@/shared/errors/app-error';

type UpdateAdmin = { actorId: string; requestId: string; adminId: string; change: UpdateAdminRequest };

/** Changes the role of someone of the team, or takes away or gives back their access (KB 11 §1). */
export class UpdateAdminUseCase {
  private readonly recordAuditEntry: RecordAuditEntryUseCase;

  constructor(private readonly dependencies: Pick<AppDependencies, 'database' | 'clock'>) {
    this.recordAuditEntry = new RecordAuditEntryUseCase(dependencies);
  }

  async execute({ actorId, requestId, adminId, change }: UpdateAdmin): Promise<void> {
    await this.dependencies.database.transaction(async (tx) => {
      const admins = new AdminsRepository(tx);
      const activeSuperAdminIds = await admins.lockActiveSuperAdmins();
      const admin = await admins.find(adminId);

      if (!admin) {
        throw notFound('admin.not_found');
      }

      const before = { role: admin.role, isActive: admin.isActive };
      const after = { role: change.role ?? admin.role, isActive: change.isActive ?? admin.isActive };

      if (before.role === after.role && before.isActive === after.isActive) {
        return;
      }

      const isOnlySuperAdmin = activeSuperAdminIds.length === 1 && activeSuperAdminIds[0] === adminId;

      if (isOnlySuperAdmin) {
        throw conflict('admin.last_super_admin');
      }

      await admins.update(adminId, after);
      if (!after.isActive) {
        await admins.closeSessions(adminId);
      }
      await this.recordAuditEntry.execute(
        { actorId, requestId, action: 'admin.updated', entity: 'admin', entityId: adminId, before, after },
        tx,
      );
    });
  }
}
