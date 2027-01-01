/** The learner's day (`YYYY-MM-DD`) at an instant. `timezone` is the IANA name of the profile. */
export function toUserLocalDate(instant: Date, timezone: string): string {
  return Temporal.Instant.fromEpochMilliseconds(instant.getTime())
    .toZonedDateTimeISO(timezone)
    .toPlainDate()
    .toString();
}
