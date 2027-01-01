/** The country, among these ISO codes, that uses a timezone (KB 03 §3). */
export function suggestCountry(timezone: string, countryCodes: string[]): string | undefined {
  const instant = Temporal.Instant.fromEpochMilliseconds(0);
  const localTime = instant.toZonedDateTimeISO(timezone);

  return countryCodes
    .filter((code) => /^[A-Z]{2}$/.test(code))
    .find((code) => {
      const timezones = new Intl.Locale(`es-${code}`).getTimeZones() ?? [];

      // `equals` knows the old names of a timezone, such as America/Buenos_Aires
      return timezones.some((candidate) => localTime.equals(instant.toZonedDateTimeISO(candidate)));
    });
}
