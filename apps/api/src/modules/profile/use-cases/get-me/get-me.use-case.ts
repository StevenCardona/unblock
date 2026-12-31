import type { Me } from '@unblock/contracts/profile/me';

import type { AppDependencies } from '@/dependencies';
import { unauthenticated } from '@/shared/errors/app-error';
import type { Actor } from '@/shared/http/access';
import { UserProfilesRepository } from '@/modules/profile/repositories/user-profiles.repository';

/** Who is signed in and where they are in the journey. */
export class GetMeUseCase {
  constructor(private readonly dependencies: Pick<AppDependencies, 'database'>) {}

  async execute(actor: Actor): Promise<Me> {
    const found = await new UserProfilesRepository(this.dependencies.database).findWithUser(actor.userId);

    if (!found) {
      throw unauthenticated();
    }

    const { user, profile } = found;

    return {
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      profile: {
        displayName: profile.displayName,
        uiLanguage: profile.uiLanguage,
        onboardingCompleted: profile.onboardingCompletedAt !== null,
        placementCompleted: profile.placementCompletedAt !== null,
        accountStatus: profile.accountStatus,
      },
    };
  }
}
