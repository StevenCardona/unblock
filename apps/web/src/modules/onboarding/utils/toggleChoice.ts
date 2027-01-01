/** Adds a choice at the end, or takes it out when it was already there. */
export function toggleChoice(values: string[], value: string): string[] {
  return values.includes(value) ? values.filter((chosen) => chosen !== value) : [...values, value];
}
