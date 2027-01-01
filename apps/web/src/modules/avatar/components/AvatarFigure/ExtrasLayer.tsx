import type { AvatarConfig } from '@unblock/contracts/avatar/avatar';

import { fixedColours } from '@/modules/avatar/constants/avatarColours';

type ExtrasLayerProps = Pick<AvatarConfig, 'glasses' | 'accessory'>;

export function ExtrasLayer({ glasses, accessory }: ExtrasLayerProps) {
  return (
    <>
      {glasses !== 'none' && (
        <g fill="none" stroke={fixedColours.ink} strokeWidth="3.5">
          {glasses === 'rounded' ? (
            <path d="M79 86h8a7 7 0 0 1 7 7v2a7 7 0 0 1-7 7h-8a7 7 0 0 1-7-7v-2a7 7 0 0 1 7-7zM113 86h8a7 7 0 0 1 7 7v2a7 7 0 0 1-7 7h-8a7 7 0 0 1-7-7v-2a7 7 0 0 1 7-7z" />
          ) : (
            <path d="M71 94a12 12 0 1 0 24 0a12 12 0 1 0-24 0zM105 94a12 12 0 1 0 24 0a12 12 0 1 0-24 0z" />
          )}
          <path d="M95 93h10" />
        </g>
      )}
      {accessory === 'earrings' && (
        <g fill={fixedColours.earrings}>
          <circle cx="60" cy="110" r="4.5" />
          <circle cx="140" cy="110" r="4.5" />
        </g>
      )}
      {accessory === 'scarf' && (
        <g fill={fixedColours.scarf}>
          <path d="M70 144q30 18 60 0l5 15q-35 20-70 0z" />
          <path d="M112 160l16-5 8 33-16 4z" />
          <path d="M112 160l16-5 2 9-16 5z" fill={fixedColours.shadow} />
        </g>
      )}
      {accessory === 'lanyard' && (
        <>
          <path d="M74 151l26 32 26-32" fill="none" stroke={fixedColours.lanyard} strokeWidth="5" />
          <rect x="89" y="178" width="22" height="22" rx="4" fill={fixedColours.white} />
          <path d="M94 187h12M94 193h8" stroke={fixedColours.lanyard} strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}
    </>
  );
}
