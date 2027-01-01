import type { AvatarConfig } from '@unblock/contracts/avatar/avatar';

type HairDrawing = {
  /** Behind the head */
  back?: string;
  /** Over the forehead */
  front?: string;
};

/** SVG paths on the 200×200 canvas of the character, from `docs/design/assets/avatar`. */
export const hairDrawings: Record<AvatarConfig['hairStyle'], HairDrawing> = {
  none: {},
  buzz: { front: 'M62 80c2-24 18-36 38-36s36 12 38 36c-10-8-24-12-38-12s-28 4-38 12z' },
  short: { front: 'M60 84c0-28 18-42 40-42s40 14 40 42c-6-12-20-18-30-18-12 0-30 4-50 18z' },
  sideSwept: { front: 'M60 88c-2-30 16-46 40-46 26 0 42 16 40 44-14-14-34-22-58-20-10 6-16 14-22 22z' },
  spiky: { front: 'M58 88c-4-30 14-48 42-48 30 0 46 18 42 46l-10-12-8 8-8-12-10 10-8-12-12 10-8-8z' },
  curly: {
    front:
      'M56 70a14 14 0 1 0 28 0a14 14 0 1 0-28 0zM71 56a15 15 0 1 0 30 0a15 15 0 1 0-30 0zM88 52a16 16 0 1 0 32 0a16 16 0 1 0-32 0zM107 58a15 15 0 1 0 30 0a15 15 0 1 0-30 0zM121 74a13 13 0 1 0 26 0a13 13 0 1 0-26 0zM54 86a10 10 0 1 0 20 0a10 10 0 1 0-20 0zM129 90a9 9 0 1 0 18 0a9 9 0 1 0-18 0z',
  },
  bob: {
    back: 'M56 96c-6-34 12-56 44-56s50 22 44 56l6 52H50z',
    front: 'M60 92c-2-32 16-50 40-50s42 18 40 50c-10-20-26-28-40-28s-30 8-40 28z',
  },
  long: {
    back: 'M54 100c-4-36 14-60 46-60s50 24 46 60l8 74H46z',
    front: 'M58 92c-2-32 16-50 42-50s44 18 42 50c-6-16-12-24-20-26-10 10-30 14-64 26z',
  },
  headscarf: {
    back: 'M50 84c0-34 22-52 50-52s50 18 50 52c0 10-6 14-14 14H64c-8 0-14-4-14-14z',
    front:
      'M56 78c4-26 22-40 44-40s40 14 44 40c-14-8-28-10-44-10s-30 2-44 10zM100 30c14 0 22 6 22 12-6-2-14-2-22 2-8-4-16-4-22-2 0-6 8-12 22-12z',
  },
};
