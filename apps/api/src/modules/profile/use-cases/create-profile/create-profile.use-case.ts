import type { UiLanguage } from '@unblock/contracts/profile/ui-language';

import type { DatabaseExecutor } from '@/dependencies';
import { UserProfilesRepository } from '@/modules/profile/repositories/user-profiles.repository';

type NewProfile = { userId: string; uiLanguage: UiLanguage; timezone: string };

/** Creates the profile of a person who just signed up. */
export class CreateProfileUseCase {
  async execute(profile: NewProfile, tx: DatabaseExecutor): Promise<void> {
    await new UserProfilesRepository(tx).insert(profile);
  }
}
