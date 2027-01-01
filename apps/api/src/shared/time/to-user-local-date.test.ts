import { expect, it } from 'vitest';

import { toUserLocalDate } from './to-user-local-date.ts';

it.each([
  ['2026-01-16T04:59:59Z', 'America/Bogota', '2026-01-15'],
  ['2026-01-16T05:00:00Z', 'America/Bogota', '2026-01-16'],
  ['2026-01-16T04:59:59Z', 'Europe/Madrid', '2026-01-16'],
])('places %s in %s on %s', (instant, timezone, localDate) => {
  expect(toUserLocalDate(new Date(instant), timezone)).toBe(localDate);
});
