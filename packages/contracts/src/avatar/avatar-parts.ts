/** The pieces of a character and the options of each one (KB 03 §5). The web draws them; store items arrive with S29. */
export const avatarParts = {
  skinTone: ['tone1', 'tone2', 'tone3', 'tone4', 'tone5'],
  faceShape: ['oval', 'round', 'square'],
  expression: ['smiling', 'calm', 'determined'],
  eyebrows: ['soft', 'straight', 'thick'],
  facialHair: ['none', 'stubble', 'moustache', 'beard'],
  hairStyle: ['none', 'buzz', 'short', 'sideSwept', 'spiky', 'curly', 'bob', 'long', 'headscarf'],
  hairColor: ['black', 'brown', 'chestnut', 'blonde', 'gray', 'purple'],
  top: ['tshirt', 'shirt', 'sweater'],
  topColor: ['violet', 'teal', 'orange', 'navy', 'pink', 'gray'],
  glasses: ['none', 'rounded', 'round'],
  accessory: ['none', 'earrings', 'scarf', 'lanyard'],
  background: ['violet', 'lime', 'cyan', 'orange', 'pink'],
} as const;

export type AvatarPart = keyof typeof avatarParts;
