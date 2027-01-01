import { z } from 'zod';

import { avatarParts } from './avatar-parts.ts';

/** One option of every piece. */
export const avatarConfigSchema = z.strictObject({
  skinTone: z.enum(avatarParts.skinTone),
  faceShape: z.enum(avatarParts.faceShape),
  expression: z.enum(avatarParts.expression),
  eyebrows: z.enum(avatarParts.eyebrows),
  facialHair: z.enum(avatarParts.facialHair),
  hairStyle: z.enum(avatarParts.hairStyle),
  hairColor: z.enum(avatarParts.hairColor),
  top: z.enum(avatarParts.top),
  topColor: z.enum(avatarParts.topColor),
  glasses: z.enum(avatarParts.glasses),
  accessory: z.enum(avatarParts.accessory),
  background: z.enum(avatarParts.background),
});

export type AvatarConfig = z.infer<typeof avatarConfigSchema>;

export const avatarSchema = z.object({ config: avatarConfigSchema });

export type AvatarResponse = z.infer<typeof avatarSchema>;

/** Who has not built a character yet. */
export const defaultAvatarConfig: AvatarConfig = {
  skinTone: 'tone3',
  faceShape: 'oval',
  expression: 'smiling',
  eyebrows: 'soft',
  facialHair: 'none',
  hairStyle: 'bob',
  hairColor: 'brown',
  top: 'tshirt',
  topColor: 'violet',
  glasses: 'none',
  accessory: 'none',
  background: 'violet',
};
