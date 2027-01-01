/** The same text in the two languages of the interface. */
export type Text = readonly [es: string, en: string];

/** One statement per sublevel: .1, .2 and .3. */
type PerSublevel = readonly [Text, Text, Text];

type SeasonContent = {
  /** Stages 1, 3 and 5 are spoken and stages 2 and 4 are written: `stages.ts` links them to the statements. */
  stages: readonly [Text, Text, Text, Text, Text];
  finalChallenge: Text;
  canDos: Record<'L' | 'S' | 'R' | 'W', PerSublevel>;
};

/** What a world teaches in each season that has content (KB 06 §2). */
export type WorldContent = Record<'A1' | 'A2' | 'B1', SeasonContent>;
