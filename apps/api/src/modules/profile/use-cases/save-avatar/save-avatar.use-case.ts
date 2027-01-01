import type { AvatarConfig, AvatarResponse } from '@unblock/contracts/avatar/avatar';

import type { DatabaseExecutor } from '@/dependencies';
import { AvatarsRepository } from '@/modules/profile/repositories/avatars.repository';

/** From the editor, and from the onboarding inside its own transaction. */
export class SaveAvatarUseCase {
  async execute(userId: string, config: AvatarConfig, executor: DatabaseExecutor): Promise<AvatarResponse> {
    await new AvatarsRepository(executor).save(userId, config);

    return { config };
  }
}
