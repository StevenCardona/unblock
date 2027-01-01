import { avatarConfigSchema, type AvatarConfig } from '@unblock/contracts/avatar/avatar';
import { avatarParts } from '@unblock/contracts/avatar/avatar-parts';

export function pickRandomAvatar(): AvatarConfig {
  const choices = Object.entries(avatarParts).map(([part, options]) => [
    part,
    options[Math.floor(Math.random() * options.length)],
  ]);

  return avatarConfigSchema.parse(Object.fromEntries(choices));
}
