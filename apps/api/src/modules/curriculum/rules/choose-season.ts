import { cefrLevelSchema, type CefrLevel } from '@unblock/contracts/common/cefr-level';

type PerSkill = Record<'L' | 'S' | 'R' | 'W', number>;

const sublevelsPerLevel = 3;

/**
 * The level of the map: the highest one that at least 2 skills reach (KB 04 §5). Without a season for it, the closest
 * one below.
 */
export function chooseSeason(sublevels: PerSkill, seasonLevels: CefrLevel[]): CefrLevel {
  const [, secondHighest = 1] = Object.values(sublevels).sort((one, other) => other - one);
  const reachedLevels = cefrLevelSchema.options.slice(0, Math.ceil(secondHighest / sublevelsPerLevel));
  const season = reachedLevels.findLast((level) => seasonLevels.includes(level)) ?? seasonLevels[0];

  if (season === undefined) {
    throw new Error('There is no published season');
  }

  return season;
}
