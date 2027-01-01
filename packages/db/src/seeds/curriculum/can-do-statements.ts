import { sql } from 'drizzle-orm';

import type { DatabaseExecutor } from '@unblock/db/client';
import { canDoStatements, type NewCanDoStatement } from '@unblock/db/schema/curriculum/can-do-statements';

import { worldThemes } from './world-themes.ts';

/** First sublevel, from 1 (A1.1) to 15 (C1.3), of each season with content (KB 04 §2). */
export const firstSublevels = { A1: 1, A2: 4, B1: 7 } as const;

const skills = ['L', 'S', 'R', 'W'] as const;

/** Key of the statement of a theme, skill and sublevel. */
export function toCanDoKey(themeKey: string, skill: (typeof skills)[number], sublevel: number): string {
  return `${themeKey}.${skill}.${sublevel.toString()}`;
}

const canDoSeeds: readonly NewCanDoStatement[] = worldThemes.flatMap(({ key: themeKey, content }) =>
  (['A1', 'A2', 'B1'] as const).flatMap((season) =>
    skills.flatMap((skill) =>
      content[season].canDos[skill].map(([textEs, textEn], index) => {
        const sublevel = firstSublevels[season] + index;

        return { key: toCanDoKey(themeKey, skill, sublevel), themeKey, skill, sublevel, textEs, textEn };
      }),
    ),
  ),
);

/** Inserts or refreshes the "I can…" statements. One that an admin edited is not touched. */
export async function seedCanDoStatements(database: DatabaseExecutor): Promise<void> {
  await database
    .insert(canDoStatements)
    .values([...canDoSeeds])
    .onConflictDoUpdate({
      target: canDoStatements.key,
      set: { textEs: sql`excluded.text_es`, textEn: sql`excluded.text_en`, updatedAt: sql`now()` },
      setWhere: sql`${canDoStatements.updatedBy} is null
        and (${canDoStatements.textEs}, ${canDoStatements.textEn})
          is distinct from (excluded.text_es, excluded.text_en)`,
    });
}
