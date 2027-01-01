import type { AvatarConfig } from '@unblock/contracts/avatar/avatar';
import type { ReactNode } from 'react';

import { avatarColours, fixedColours } from '@/modules/avatar/constants/avatarColours';

const faceShapes: Record<AvatarConfig['faceShape'], string> = {
  oval: 'M62 94a38 42 0 1 0 76 0a38 42 0 1 0-76 0z',
  round: 'M60 94a40 39 0 1 0 80 0a40 39 0 1 0-80 0z',
  square: 'M62 84c0-20 16-32 38-32s38 12 38 32v26c0 16-12 26-26 26H88c-14 0-26-10-26-26z',
};

const eyebrows: Record<AvatarConfig['eyebrows'], { lines: string; width: number }> = {
  soft: { lines: 'M76 82q8-5 15 0M109 82q8-5 15 0', width: 4 },
  straight: { lines: 'M76 81h15M109 81h15', width: 4 },
  thick: { lines: 'M75 82q8-5 17-1M108 81q9-4 17 1', width: 7 },
};

const beard = 'M60 100c-1 26 16 39 40 39s41-13 40-39c-5 7-14 8-20 6-13-4-27-4-40 0-6 2-15 1-20-6z';
const mouthOpening = 'M84 115a16 8 0 1 0 32 0a16 8 0 1 0-32 0z';

const expressions: Record<AvatarConfig['expression'], { eyes: ReactNode; mouth: string }> = {
  smiling: { eyes: <OpenEyes height={5} />, mouth: 'M88 112q12 10 24 0' },
  calm: {
    eyes: (
      <path
        d="M78 93q6 5 12 0M110 93q6 5 12 0"
        fill="none"
        stroke={fixedColours.ink}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    ),
    mouth: 'M91 114q9 4 18 0',
  },
  determined: { eyes: <OpenEyes height={4} />, mouth: 'M90 115q12 2 20-3' },
};

type FaceLayerProps = {
  config: AvatarConfig;
  skinColour: string;
};

export function FaceLayer({ config, skinColour }: FaceLayerProps) {
  const hairColour = avatarColours.hairColor[config.hairColor];
  const brows = eyebrows[config.eyebrows];
  const { eyes, mouth } = expressions[config.expression];

  return (
    <>
      <g fill={skinColour}>
        <circle cx="62" cy="98" r="9" />
        <circle cx="138" cy="98" r="9" />
        <path d={faceShapes[config.faceShape]} />
      </g>
      <g fill={fixedColours.blush} opacity="0.25">
        <circle cx="76" cy="108" r="6" />
        <circle cx="124" cy="108" r="6" />
      </g>
      {config.facialHair === 'stubble' && <path d={beard} fill={hairColour} opacity="0.3" />}
      {config.facialHair === 'beard' && <path d={`${beard}${mouthOpening}`} fillRule="evenodd" fill={hairColour} />}
      {eyes}
      <path d={brows.lines} fill="none" stroke={hairColour} strokeWidth={brows.width} strokeLinecap="round" />
      <path d={mouth} fill="none" stroke={fixedColours.ink} strokeWidth="3.5" strokeLinecap="round" />
      {config.facialHair === 'moustache' && (
        <path d="M80 111c5-9 13-10 20-4 7-6 15-5 20 4-7 3-14 2-20-2-6 4-13 5-20 2z" fill={hairColour} />
      )}
    </>
  );
}

function OpenEyes({ height }: { height: number }) {
  return (
    <g fill={fixedColours.ink}>
      <ellipse cx="84" cy="94" rx="4" ry={height} />
      <ellipse cx="116" cy="94" rx="4" ry={height} />
    </g>
  );
}
