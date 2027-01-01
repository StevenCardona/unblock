import type { AvatarConfig } from '@unblock/contracts/avatar/avatar';

import { avatarColours, fixedColours } from '@/modules/avatar/constants/avatarColours';
import { hairDrawings } from '@/modules/avatar/constants/hairDrawings';

import { ClothesLayer } from './ClothesLayer';
import { ExtrasLayer } from './ExtrasLayer';
import { FaceLayer } from './FaceLayer';

type AvatarFigureProps = {
  config: AvatarConfig;
  /** Read by screen readers. Without it the character is decoration */
  label?: string;
  /** Part of the 200×200 canvas to show; all of it by default */
  viewBox?: string;
  className?: string;
};

/** Draws a character, the same at any size. Its size comes from `className`. */
export function AvatarFigure({ config, label, viewBox = '0 0 200 200', className }: AvatarFigureProps) {
  const hair = hairDrawings[config.hairStyle];
  const hairColour =
    config.hairStyle === 'headscarf' ? fixedColours.headscarf : avatarColours.hairColor[config.hairColor];
  const skinColour = avatarColours.skinTone[config.skinTone];

  return (
    <svg
      viewBox={viewBox}
      className={className}
      {...(label === undefined ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label })}
    >
      <rect width="200" height="200" fill={avatarColours.background[config.background]} />
      <circle cx="160" cy="36" r="30" fill={fixedColours.white} opacity="0.35" />
      {hair.back && <path d={hair.back} fill={hairColour} />}
      <ClothesLayer top={config.top} topColour={avatarColours.topColor[config.topColor]} skinColour={skinColour} />
      <FaceLayer config={config} skinColour={skinColour} />
      {hair.front && <path d={hair.front} fill={hairColour} />}
      <ExtrasLayer glasses={config.glasses} accessory={config.accessory} />
    </svg>
  );
}
