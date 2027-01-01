import { sql } from 'drizzle-orm';

import type { DatabaseExecutor } from '@unblock/db/client';
import { seasons, type NewSeason } from '@unblock/db/schema/curriculum/seasons';
import { worlds, type NewWorld } from '@unblock/db/schema/curriculum/worlds';

import { worldThemes } from './world-themes.ts';

// KB 06 §2: the MVP has the content of A1, A2 and B1
const seasonSeeds: readonly Pick<NewSeason, 'cefrLevel' | 'status'>[] = [
  { cefrLevel: 'A1', status: 'published' },
  { cefrLevel: 'A2', status: 'published' },
  { cefrLevel: 'B1', status: 'published' },
  { cefrLevel: 'B2', status: 'draft' },
  { cefrLevel: 'C1', status: 'draft' },
];

const worldSeeds: readonly NewWorld[] = seasonSeeds.flatMap(({ cefrLevel, status }) =>
  worldThemes.map(({ key, name, description, illustrationKey }, index) => ({
    seasonLevel: cefrLevel,
    themeKey: key,
    name,
    descriptionEs: description[0],
    descriptionEn: description[1],
    illustrationKey,
    sortOrder: index + 1,
    status,
  })),
);

/** Inserts or refreshes the seasons and their worlds. What an admin edited is not touched. */
export async function seedSeasonsAndWorlds(database: DatabaseExecutor): Promise<void> {
  await database
    .insert(seasons)
    .values([...seasonSeeds])
    .onConflictDoUpdate({
      target: seasons.cefrLevel,
      set: { status: sql`excluded.status`, updatedAt: sql`now()` },
      setWhere: sql`${seasons.updatedBy} is null and ${seasons.status} is distinct from excluded.status`,
    });
  await database
    .insert(worlds)
    .values([...worldSeeds])
    .onConflictDoUpdate({
      target: [worlds.seasonLevel, worlds.themeKey],
      set: {
        name: sql`excluded.name`,
        descriptionEs: sql`excluded.description_es`,
        descriptionEn: sql`excluded.description_en`,
        illustrationKey: sql`excluded.illustration_key`,
        sortOrder: sql`excluded.sort_order`,
        status: sql`excluded.status`,
        updatedAt: sql`now()`,
      },
      setWhere: sql`${worlds.updatedBy} is null
        and (${worlds.name}, ${worlds.descriptionEs}, ${worlds.descriptionEn}, ${worlds.illustrationKey},
          ${worlds.sortOrder}, ${worlds.status})
          is distinct from (excluded.name, excluded.description_es, excluded.description_en,
            excluded.illustration_key, excluded.sort_order, excluded.status)`,
    });
}
