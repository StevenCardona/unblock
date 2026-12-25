/** The only source of "now"; tests pass a fixed one. */
export type Clock = { now: () => Date };

export const systemClock: Clock = { now: () => new Date() };
