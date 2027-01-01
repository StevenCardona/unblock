import type { DatabaseExecutor } from '@/dependencies';
import { UserProfilesRepository } from '@/modules/profile/repositories/user-profiles.repository';

type ProfileChange = Parameters<UserProfilesRepository['update']>[1];

/** The door for other modules that change the profile of a learner. */
export class UpdateProfileUseCase {
  async execute(userId: string, change: ProfileChange, tx: DatabaseExecutor): Promise<void> {
    await new UserProfilesRepository(tx).update(userId, change);
  }
}
