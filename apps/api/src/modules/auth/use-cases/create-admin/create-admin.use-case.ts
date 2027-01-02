import type { CreateAdminRequest } from '@unblock/contracts/admin/admin-account';

import type { AppDependencies } from '@/dependencies';
import { RecordAuditEntryUseCase } from '@/modules/admin/use-cases/record-audit-entry/record-audit-entry.use-case';
import { AdminsRepository } from '@/modules/auth/repositories/admins.repository';
import { conflict } from '@/shared/errors/app-error';

type CreateAdmin = CreateAdminRequest & {
  /** Null when the script of the first super admin runs it. */
  actorId: string | null;
  requestId: string | null;
};

/** Gives someone of the team an account in the panel and sends them the link to create their password (KB 11 §1). */
export class CreateAdminUseCase {
  private readonly recordAuditEntry: RecordAuditEntryUseCase;

  constructor(
    private readonly dependencies: Pick<AppDependencies, 'database' | 'clock' | 'emailSender' | 'adminOrigin'>,
  ) {
    this.recordAuditEntry = new RecordAuditEntryUseCase(dependencies);
  }

  async execute({ actorId, requestId, name, email, role }: CreateAdmin): Promise<void> {
    const { database, emailSender, adminOrigin } = this.dependencies;

    await database.transaction(async (tx) => {
      const admins = new AdminsRepository(tx);

      if (await admins.isEmailTaken(email)) {
        throw conflict('admin.email_taken');
      }

      const adminId = await admins.insert({ name, email, role });
      await this.recordAuditEntry.execute(
        {
          actorId,
          requestId,
          action: 'admin.created',
          entity: 'admin',
          entityId: adminId,
          before: null,
          after: { name, email, role, isActive: true },
        },
        tx,
      );
    });

    const setPasswordUrl = `${adminOrigin}/forgot-password`;
    await emailSender.send({
      to: email,
      locale: 'es',
      content: { template: 'admin-invitation', variables: { setPasswordUrl } },
    });
  }
}
