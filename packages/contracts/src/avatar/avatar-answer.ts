import { avatarConfigSchema, type AvatarConfig } from './avatar.ts';

/** A character as the answer of an onboarding question, whose values are texts: `hairStyle:short`. */
export function toAvatarAnswer(config: AvatarConfig): string[] {
  return Object.entries(config).map(([part, option]) => `${part}:${option}`);
}

/** Undefined when a piece is missing, repeated or unknown. */
export function readAvatarAnswer(values: string[]): AvatarConfig | undefined {
  const options = new Map(values.map((value) => [value.split(':')[0], value.split(':')[1]]));

  return options.size === values.length ? avatarConfigSchema.safeParse(Object.fromEntries(options)).data : undefined;
}
