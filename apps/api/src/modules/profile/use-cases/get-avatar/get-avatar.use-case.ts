import { defaultAvatarConfig, type AvatarResponse } from '@unblock/contracts/avatar/avatar';

import type { AppDependencies } from '@/dependencies';
import { AvatarsRepository } from '@/modules/profile/repositories/avatars.repository';
import type { Actor } from '@/shared/http/access';

export class GetAvatarUseCase {
  constructor(private readonly dependencies: Pick<AppDependencies, 'database'>) {}

  async execute(actor: Actor): Promise<AvatarResponse> {
    const config = await new AvatarsRepository(this.dependencies.database).findByUser(actor.userId);

    return { config: config ?? defaultAvatarConfig };
  }
}
