import { describe, expect, it } from 'vitest';

import { findUsagePeriod } from './find-usage-period.ts';

// KB 12 §3: periods `day`, `month` and `lifetime`, by the learner's calendar
describe('findUsagePeriod', () => {
  it.each([
    ['day', '2026-01-15', 'America/Bogota', '2026-01-15', '2026-01-16T05:00:00Z'],
    ['day', '2026-01-15', 'Europe/Madrid', '2026-01-15', '2026-01-15T23:00:00Z'],
    // The clocks change at midnight: the next day starts at 01:00
    ['day', '2026-09-05', 'America/Santiago', '2026-09-05', '2026-09-06T04:00:00Z'],
    ['month', '2026-01-31', 'America/Bogota', '2026-01-01', '2026-02-01T05:00:00Z'],
    ['month', '2026-12-31', 'America/Bogota', '2026-12-01', '2027-01-01T05:00:00Z'],
  ] as const)('finds the %s of %s in %s', (period, localDate, timezone, startDate, renewsAt) => {
    expect(findUsagePeriod(period, localDate, timezone)).toEqual({ startDate, renewsAt: new Date(renewsAt) });
  });

  it('never renews a lifetime', () => {
    const first = findUsagePeriod('lifetime', '2026-01-15', 'America/Bogota');
    const later = findUsagePeriod('lifetime', '2030-06-01', 'America/Bogota');

    expect(first.renewsAt).toBeNull();
    expect(later).toEqual(first);
  });
});
