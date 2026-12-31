import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { ImageResponse } from 'next/og';

export const openGraphImageSize = { width: 1200, height: 630 };

const [backgroundPng, wordmarkSvg, titleFont] = await Promise.all([
  readFile(join(process.cwd(), 'src/shared/seo/og-background.png'), 'base64'),
  readFile(join(process.cwd(), 'public/logo/wordmark-light.svg'), 'base64'),
  readFile(join(process.cwd(), 'src/shared/seo/fonts/SpaceGrotesk-Bold.ttf')),
]);

/** Link preview in the brand style: background art, logo and one title (DESIGN.md). */
export function buildOpenGraphImage(title: string): ImageResponse {
  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', fontFamily: 'Space Grotesk' }}>
      <img
        src={`data:image/png;base64,${backgroundPng}`}
        alt=""
        width={1200}
        height={630}
        style={{ position: 'absolute' }}
      />
      <img
        src={`data:image/svg+xml;base64,${wordmarkSvg}`}
        alt=""
        width={224}
        height={64}
        style={{ position: 'absolute', left: 72, top: 72 }}
      />
      <div
        style={{ position: 'absolute', left: 72, top: 230, width: 640, color: 'white', fontSize: 68, lineHeight: 1.08 }}
      >
        {title}
      </div>
    </div>,
    { ...openGraphImageSize, fonts: [{ name: 'Space Grotesk', data: titleFont, weight: 700 }] },
  );
}
