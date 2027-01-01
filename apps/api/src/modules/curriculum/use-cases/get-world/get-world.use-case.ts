import type { WorldResponse } from '@unblock/contracts/curriculum/world';

import type { AppDependencies } from '@/dependencies';
import { CurriculumRepository } from '@/modules/curriculum/repositories/curriculum.repository';
import { ReadLearnerSeasonUseCase } from '@/modules/curriculum/use-cases/read-learner-season/read-learner-season.use-case';
import { notFound } from '@/shared/errors/app-error';
import type { Actor } from '@/shared/http/access';

/** A world of the learner's season with its guide and stages, in their language. */
export class GetWorldUseCase {
  private readonly readLearnerSeason = new ReadLearnerSeasonUseCase();

  constructor(private readonly dependencies: Pick<AppDependencies, 'database'>) {}

  async execute(actor: Actor, worldKey: string): Promise<WorldResponse> {
    const { database } = this.dependencies;
    const { cefrLevel, worlds, isExploreMode, isSpanish } = await this.readLearnerSeason.execute(
      actor.userId,
      database,
    );
    const world = worlds.find(({ themeKey }) => themeKey === worldKey);

    if (!world) {
      throw notFound('curriculum.world_not_found');
    }

    const curriculum = new CurriculumRepository(database);
    const guide = await curriculum.findGuide(world.themeKey);

    if (!guide) {
      throw new Error(`The world "${world.themeKey}" has no guide`);
    }

    const stages = await curriculum.listStages(world.id);
    const lockReason = isExploreMode ? 'explore_mode' : null;

    return {
      key: world.themeKey,
      name: world.name,
      description: isSpanish ? world.descriptionEs : world.descriptionEn,
      illustrationKey: world.illustrationKey,
      cefrLevel,
      position: worlds.indexOf(world) + 1,
      worldsCount: worlds.length,
      lockReason,
      guide: {
        name: guide.name,
        jobRole: guide.jobRole,
        illustrationKey: guide.illustrationKey,
        introLine: guide.baseLines.worldIntro[isSpanish ? 'es' : 'en'],
      },
      stages: stages.map(({ id, titleEs, titleEn, isFinalChallenge }) => ({
        id,
        title: isSpanish ? titleEs : titleEn,
        isFinalChallenge,
        lockReason,
      })),
    };
  }
}
