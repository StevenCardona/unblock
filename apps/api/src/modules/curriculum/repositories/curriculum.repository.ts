import type { CefrLevel } from '@unblock/contracts/common/cefr-level';
import type { DatabaseExecutor } from '@unblock/db/client';
import { seasons } from '@unblock/db/schema/curriculum/seasons';
import { stages, type Stage } from '@unblock/db/schema/curriculum/stages';
import { worldGuides, type WorldGuide } from '@unblock/db/schema/curriculum/world-guides';
import { worlds, type World } from '@unblock/db/schema/curriculum/worlds';
import { and, asc, eq } from 'drizzle-orm';

/** The published curriculum, which is the same for everyone. */
export class CurriculumRepository {
  constructor(private readonly executor: DatabaseExecutor) {}

  async listSeasonLevels(): Promise<CefrLevel[]> {
    const publishedSeasons = await this.executor
      .select({ cefrLevel: seasons.cefrLevel })
      .from(seasons)
      .where(eq(seasons.status, 'published'))
      .orderBy(asc(seasons.cefrLevel));

    return publishedSeasons.map(({ cefrLevel }) => cefrLevel);
  }

  async listWorlds(seasonLevel: CefrLevel): Promise<World[]> {
    return this.executor
      .select()
      .from(worlds)
      .where(and(eq(worlds.seasonLevel, seasonLevel), eq(worlds.status, 'published')))
      .orderBy(asc(worlds.sortOrder));
  }

  async listStages(worldId: string): Promise<Stage[]> {
    return this.executor
      .select()
      .from(stages)
      .where(and(eq(stages.worldId, worldId), eq(stages.status, 'published')))
      .orderBy(asc(stages.sortOrder));
  }

  async findGuide(themeKey: string): Promise<WorldGuide | undefined> {
    const [guide] = await this.executor.select().from(worldGuides).where(eq(worldGuides.themeKey, themeKey));

    return guide;
  }
}
