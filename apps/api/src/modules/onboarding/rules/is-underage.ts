const minimumAge = 18;

/** KB 02 §7: only people of 18 or more. Both dates are `YYYY-MM-DD`; `today` is the learner's day. */
export function isUnderage(birthDate: string, today: string): boolean {
  const birthday = Temporal.PlainDate.from(birthDate).add({ years: minimumAge });

  return Temporal.PlainDate.compare(birthday, today) > 0;
}
