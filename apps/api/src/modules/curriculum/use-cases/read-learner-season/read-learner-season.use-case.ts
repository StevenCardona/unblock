import type { CefrLevel } from '@unblock/contracts/common/cefr-level';

import type { DatabaseExecutor } from '@/dependencies';
import { CurriculumRepository } from '@/modules/curriculum/repositories/curriculum.repository';
import { chooseSeason } from '@/modules/curriculum/rules/choose-season';
import { orderWorlds } from '@/modules/curriculum/rules/order-worlds';
import { UserProfilesRepository } from '@/modules/profile/repositories/user-profiles.repository';
import { forbidden } from '@/shared/errors/app-error';

type LearnerSeason = {
  cefrLevel: CefrLevel;
  /** In the order of this learner. */
  worlds: Awaited<ReturnType<CurriculumRepository['listWorlds']>>;
  isExploreMode: boolean;
  isSpanish: boolean;
};

/** The season that a learner sees, shared by the map and the page of a world. */
export class ReadLearnerSeasonUseCase {
  async execute(userId: string, executor: DatabaseExecutor): Promise<LearnerSeason> {
    const profile = (await new UserProfilesRepository(executor).findWithUser(userId))?.profile;

    if (!profile?.onboardingCompletedAt || !profile.initialSublevels) {
      throw forbidden('onboarding.required');
    }

    const curriculum = new CurriculumRepository(executor);
    // Before the placement test, the hypothesis of the onboarding decides the season
    const cefrLevel = chooseSeason(profile.initialSublevels, await curriculum.listSeasonLevels());
    const interests = { goals: profile.goals ?? [], contexts: profile.contexts ?? [] };

    return {
      cefrLevel,
      worlds: orderWorlds(await curriculum.listWorlds(cefrLevel), cefrLevel, interests),
      isExploreMode: profile.placementCompletedAt === null,
      isSpanish: profile.uiLanguage === 'es',
    };
  }
}
