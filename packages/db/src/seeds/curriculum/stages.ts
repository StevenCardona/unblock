import { inArray, sql } from 'drizzle-orm';

import type { DatabaseExecutor } from '@unblock/db/client';
import { stages, type NewStage } from '@unblock/db/schema/curriculum/stages';
import { worlds } from '@unblock/db/schema/curriculum/worlds';

import { firstSublevels, toCanDoKey } from './can-do-statements.ts';
import { worldThemes } from './world-themes.ts';

type CanDoOfStage = { skills: readonly ('L' | 'S' | 'R' | 'W')[]; sublevelOffset: 0 | 1 | 2 };

// Spoken and written stages take turns and go up one sublevel at a time. Every statement of the season has a stage
const canDosByStage: readonly CanDoOfStage[] = [
  { skills: ['L', 'S'], sublevelOffset: 0 },
  { skills: ['R', 'W'], sublevelOffset: 0 },
  { skills: ['L', 'S'], sublevelOffset: 1 },
  { skills: ['R', 'W'], sublevelOffset: 1 },
  { skills: ['L', 'S'], sublevelOffset: 2 },
  { skills: ['L', 'S', 'R', 'W'], sublevelOffset: 2 },
];

/** Inserts or refreshes the 5 stages and the final challenge of each world with content (KB 06 §1). */
export async function seedStages(database: DatabaseExecutor): Promise<void> {
  const seasonsWithContent = ['A1', 'A2', 'B1'] as const;
  const savedWorlds = await database.select().from(worlds).where(inArray(worlds.seasonLevel, seasonsWithContent));
  const stageSeeds = worldThemes.flatMap(({ key: themeKey, content }) =>
    seasonsWithContent.flatMap((season) => {
      const world = savedWorlds.find((saved) => saved.seasonLevel === season && saved.themeKey === themeKey);

      if (!world) {
        throw new Error(`The world "${themeKey}" of ${season} has no row`);
      }

      const titles = [...content[season].stages, content[season].finalChallenge];

      return canDosByStage.map(({ skills, sublevelOffset }, index): NewStage => {
        const [titleEs, titleEn] = titles[index] ?? [];

        if (titleEs === undefined || titleEn === undefined) {
          throw new Error(`A stage of "${themeKey}" in ${season} has no title`);
        }

        const sublevel = firstSublevels[season] + sublevelOffset;

        return {
          worldId: world.id,
          sortOrder: index + 1,
          titleEs,
          titleEn,
          canDoKeys: skills.map((skill) => toCanDoKey(themeKey, skill, sublevel)),
          isFinalChallenge: index === canDosByStage.length - 1,
          status: 'published',
        };
      });
    }),
  );

  await database
    .insert(stages)
    .values(stageSeeds)
    .onConflictDoUpdate({
      target: [stages.worldId, stages.sortOrder],
      set: {
        titleEs: sql`excluded.title_es`,
        titleEn: sql`excluded.title_en`,
        canDoKeys: sql`excluded.can_do_keys`,
        isFinalChallenge: sql`excluded.is_final_challenge`,
        updatedAt: sql`now()`,
      },
      setWhere: sql`${stages.updatedBy} is null
        and (${stages.titleEs}, ${stages.titleEn}, ${stages.canDoKeys}, ${stages.isFinalChallenge})
          is distinct from (excluded.title_es, excluded.title_en, excluded.can_do_keys, excluded.is_final_challenge)`,
    });
}
