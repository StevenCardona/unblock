import type { AdminMe } from '@unblock/contracts/admin/admin-account';

import type { AppDependencies } from '@/dependencies';
import { AdminsRepository } from '@/modules/auth/repositories/admins.repository';
import { unauthenticated } from '@/shared/errors/app-error';
import type { AdminActor } from '@/shared/http/access';

/** The team member who is using the panel. */
export class GetAdminMeUseCase {
  constructor(private readonly dependencies: Pick<AppDependencies, 'database'>) {}

  async execute(actor: AdminActor): Promise<AdminMe> {
    const admin = await new AdminsRepository(this.dependencies.database).find(actor.userId);

    if (!admin) {
      throw unauthenticated();
    }

    return admin;
  }
}
