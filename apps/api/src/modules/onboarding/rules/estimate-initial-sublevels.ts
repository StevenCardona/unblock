type PerSkill = Record<'L' | 'S' | 'R' | 'W', number>;

// KB 03 §4: 1 → A1.2, 2 → A2.2, 3 → B1.2, 4 → B2.2, 5 → C1.1, as sublevels from 1 (A1.1) to 15 (C1.3)
const sublevelsBySelfLevel = [2, 5, 8, 11, 13];

/** The hypothesis where the placement test starts in each skill. */
export function estimateInitialSublevels({ L, S, R, W }: PerSkill): PerSkill {
  return { L: toSublevel(L), S: toSublevel(S), R: toSublevel(R), W: toSublevel(W) };
}

function toSublevel(selfLevel: number): number {
  const sublevel = sublevelsBySelfLevel[selfLevel - 1];

  if (sublevel === undefined) {
    throw new Error(`There is no self level ${selfLevel.toString()}`);
  }

  return sublevel;
}
