import type { AdminAccountsResponse } from '@unblock/contracts/admin/admin-account';

import type { AppDependencies } from '@/dependencies';
import { AdminsRepository } from '@/modules/auth/repositories/admins.repository';

/** Everyone with an account in the panel, also the deactivated ones. */
export class ListAdminsUseCase {
  constructor(private readonly dependencies: Pick<AppDependencies, 'database'>) {}

  async execute(): Promise<AdminAccountsResponse> {
    const admins = await new AdminsRepository(this.dependencies.database).list();

    return {
      items: admins.map((admin) => ({ ...admin, lastSignInAt: admin.lastSignInAt?.toISOString() ?? null })),
    };
  }
}
