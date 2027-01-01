export type UsagePeriod = {
  /** First day of the period, `YYYY-MM-DD`. */
  startDate: string;
  /** When the use starts again from zero: a midnight of the learner. Null for a lifetime. */
  renewsAt: Date | null;
};

const lifetimeStartDate = '1970-01-01';

/** The period in which a use of `localDate`, the learner's day, counts (KB 12 §3). */
export function findUsagePeriod(
  period: 'day' | 'month' | 'lifetime',
  localDate: string,
  timezone: string,
): UsagePeriod {
  const today = Temporal.PlainDate.from(localDate);

  switch (period) {
    case 'day':
      return { startDate: today.toString(), renewsAt: toStartOfDay(today.add({ days: 1 }), timezone) };
    case 'month': {
      const firstDay = today.with({ day: 1 });

      return { startDate: firstDay.toString(), renewsAt: toStartOfDay(firstDay.add({ months: 1 }), timezone) };
    }
    case 'lifetime':
      return { startDate: lifetimeStartDate, renewsAt: null };
  }
}

function toStartOfDay(date: Temporal.PlainDate, timezone: string): Date {
  return new Date(date.toZonedDateTime(timezone).epochMilliseconds);
}
