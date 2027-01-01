import type { AvatarConfig } from '@unblock/contracts/avatar/avatar';

import { fixedColours } from '@/modules/avatar/constants/avatarColours';

type ClothesLayerProps = {
  top: AvatarConfig['top'];
  topColour: string;
  skinColour: string;
};

/** Shoulders, neck and the collar of each top. */
export function ClothesLayer({ top, topColour, skinColour }: ClothesLayerProps) {
  return (
    <>
      <path d="M34 200c4-34 30-52 66-52s62 18 66 52z" fill={topColour} />
      {top === 'tshirt' && <path d="M78 150q22 24 44 0z" fill={skinColour} />}
      <rect x="88" y="124" width="24" height="30" rx="10" fill={skinColour} />
      <path d="M88 138c8 6 16 6 24 0v-8H88z" fill={fixedColours.shadow} />
      {top === 'shirt' && (
        <g fill={fixedColours.white} stroke={fixedColours.shadow} strokeWidth="2">
          <path d="M87 146l13 20-16 10-10-24z" />
          <path d="M113 146l-13 20 16 10 10-24z" />
        </g>
      )}
      {top === 'sweater' && (
        <g>
          <rect x="80" y="140" width="40" height="16" rx="8" fill={topColour} />
          <rect x="80" y="140" width="40" height="16" rx="8" fill={fixedColours.shadow} />
        </g>
      )}
    </>
  );
}
