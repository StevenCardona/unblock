import type { CefrLevel } from '@unblock/contracts/common/cefr-level';

type LearnerInterests = { goals: string[]; contexts: string[] };

const pointsPerContext = 2;
const pointsPerGoal = 1;
const pinnedThemeKey = 'first-day';
const seasonsWithPinnedWorld: readonly CefrLevel[] = ['A1', 'A2'];

// KB 06 §1: what each answer of the onboarding moves up
const themesByContext: Record<string, string[]> = {
  team_meetings: ['daily-standup'],
  documentation: ['tickets-bugs'],
  chat: ['slack-email'],
  email: ['slack-email'],
  code_review: ['feedback-review'],
  client_meetings: ['client-meeting'],
  presentations: ['demo-presentation'],
  interviews: ['job-interview'],
};
const themesByGoal: Record<string, string[]> = {
  remote_job: ['job-interview', 'slack-email'],
  interviews: ['job-interview'],
  current_job: ['daily-standup', 'tickets-bugs'],
  promotion: ['one-on-one', 'demo-presentation'],
  documentation: ['tickets-bugs'],
  clients: ['client-meeting', 'demo-presentation'],
};

/** The worlds of a season for one learner. `worlds` comes in the original order, which decides the ties. */
export function orderWorlds<World extends { themeKey: string }>(
  worlds: World[],
  season: CefrLevel,
  interests: LearnerInterests,
): World[] {
  return worlds
    .map((world) => ({ world, points: countPoints(world.themeKey, season, interests) }))
    .sort((one, other) => other.points - one.points)
    .map(({ world }) => world);
}

function countPoints(themeKey: string, season: CefrLevel, { goals, contexts }: LearnerInterests): number {
  if (themeKey === pinnedThemeKey && seasonsWithPinnedWorld.includes(season)) {
    return Number.MAX_SAFE_INTEGER;
  }

  const matchingContexts = contexts.filter((context) => themesByContext[context]?.includes(themeKey));
  const matchingGoals = goals.filter((goal) => themesByGoal[goal]?.includes(themeKey));

  return pointsPerContext * matchingContexts.length + pointsPerGoal * matchingGoals.length;
}
