import { describe, expect, it } from 'vitest';

import { orderWorlds } from './order-worlds.ts';

const originalOrder = [
  'first-day',
  'daily-standup',
  'tickets-bugs',
  'slack-email',
  'feedback-review',
  'client-meeting',
  'demo-presentation',
  'one-on-one',
  'incidents',
  'job-interview',
];
const worlds = originalOrder.map((themeKey) => ({ themeKey }));

describe('orderWorlds', () => {
  it.each([
    ['nothing that moves a world', { goals: ['other'], contexts: [] }, originalOrder],
    ['a goal', { goals: ['interviews'], contexts: [] }, ['first-day', 'job-interview', 'daily-standup']],
    [
      'a context, which weighs more than a goal',
      { goals: ['interviews'], contexts: ['client_meetings'] },
      ['first-day', 'client-meeting', 'job-interview', 'daily-standup'],
    ],
    [
      'two contexts of the same world',
      { goals: [], contexts: ['team_meetings', 'chat', 'email'] },
      ['first-day', 'slack-email', 'daily-standup', 'tickets-bugs'],
    ],
    [
      'a tie, which keeps the original order',
      { goals: ['clients'], contexts: [] },
      ['first-day', 'client-meeting', 'demo-presentation', 'daily-standup'],
    ],
  ])('with %s', (_case, interests, firstWorlds) => {
    const orderedKeys = orderWorlds(worlds, 'A2', interests).map(({ themeKey }) => themeKey);

    expect(orderedKeys.slice(0, firstWorlds.length)).toEqual(firstWorlds);
    expect(orderedKeys.toSorted()).toEqual(originalOrder.toSorted());
  });

  it.each([
    ['A1', 'first-day'],
    ['A2', 'first-day'],
    ['B1', 'job-interview'],
  ] as const)('starts %s with %s', (season, firstWorld) => {
    const [world] = orderWorlds(worlds, season, { goals: ['interviews'], contexts: [] });

    expect(world?.themeKey).toBe(firstWorld);
  });
});
