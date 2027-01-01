import type { SeasonMapResponse } from '@unblock/contracts/curriculum/season-map';

import type { AppDependencies } from '@/dependencies';
import { ReadLearnerSeasonUseCase } from '@/modules/curriculum/use-cases/read-learner-season/read-learner-season.use-case';
import type { Actor } from '@/shared/http/access';

/** The worlds of the learner's season. Everything is locked until the placement test (KB 04 §3.1). */
export class GetSeasonMapUseCase {
  private readonly readLearnerSeason = new ReadLearnerSeasonUseCase();

  constructor(private readonly dependencies: Pick<AppDependencies, 'database'>) {}

  async execute(actor: Actor): Promise<SeasonMapResponse> {
    const { cefrLevel, worlds, isExploreMode } = await this.readLearnerSeason.execute(
      actor.userId,
      this.dependencies.database,
    );

    return {
      cefrLevel,
      isExploreMode,
      worlds: worlds.map(({ themeKey, name, illustrationKey }) => ({
        key: themeKey,
        name,
        illustrationKey,
        lockReason: isExploreMode ? 'explore_mode' : null,
      })),
    };
  }
}
