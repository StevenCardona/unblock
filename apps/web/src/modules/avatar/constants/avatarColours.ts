import type { AvatarConfig } from '@unblock/contracts/avatar/avatar';

/** Colours of the illustration. They are part of the drawing, not tokens of the interface (DESIGN.md). */
export const avatarColours = {
  skinTone: { tone1: '#f5d0b5', tone2: '#e0ac85', tone3: '#c58e64', tone4: '#9a6440', tone5: '#5c3a24' },
  hairColor: {
    black: '#2b1a12',
    brown: '#4a2c1d',
    chestnut: '#8a5a2b',
    blonde: '#d9a441',
    gray: '#9ca3af',
    purple: '#7c3aed',
  },
  topColor: {
    violet: '#5b4be6',
    teal: '#0d9488',
    orange: '#f97316',
    navy: '#1c1846',
    pink: '#db2777',
    gray: '#64748b',
  },
  background: { violet: '#dcd7ff', lime: '#d9f99d', cyan: '#a5f3fc', orange: '#fed7aa', pink: '#fbcfe8' },
} satisfies { [Part in 'skinTone' | 'hairColor' | 'topColor' | 'background']: Record<AvatarConfig[Part], string> };

/** Lines and objects that the learner cannot recolour. */
export const fixedColours = {
  ink: '#1c1846',
  white: '#ffffff',
  blush: '#f472b6',
  shadow: 'rgba(0, 0, 0, 0.12)',
  headscarf: '#0d9488',
  scarf: '#dc2626',
  earrings: '#facc15',
  lanyard: '#0891b2',
};
