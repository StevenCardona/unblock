import type { SeasonMapResponse } from '@unblock/contracts/curriculum/season-map';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { WorldNode } from './WorldNode';

type SeasonMapProps = {
  worlds: SeasonMapResponse['worlds'];
  /** The learner, next to the first world */
  character: ReactNode;
};

// Percentages of the width: the path goes from one side to the other
const leftSide = 28;
const rightSide = 72;
const rowHeight = 100;

/** The worlds of the season on a winding path. It is a list, so it reads and tabs in order. */
export function SeasonMap({ worlds, character }: SeasonMapProps) {
  const translate = useTranslations('map');

  return (
    <ol aria-label={translate('worlds')} className="relative mx-auto w-full max-w-3xl">
      <li aria-hidden className="absolute inset-0">
        <svg
          viewBox={`0 0 100 ${(worlds.length * rowHeight).toString()}`}
          preserveAspectRatio="none"
          className="size-full fill-none stroke-brand-tint-strong stroke-14"
        >
          <path
            d={buildPath(worlds.length)}
            strokeLinecap="round"
            strokeDasharray="2 26"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </li>
      {worlds.map((world, index) => (
        <li key={world.key} className="relative h-48">
          <div className="absolute top-1/2 -translate-1/2" style={{ left: `${findSide(index).toString()}%` }}>
            <WorldNode world={world} />
            {index === 0 && <div className="absolute top-5 left-full -ml-3">{character}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}

function findSide(index: number): number {
  return index % 2 === 0 ? leftSide : rightSide;
}

/** Goes through the centre of each row, with a curve between every two worlds. */
function buildPath(worldsCount: number): string {
  const points = Array.from({ length: worldsCount }, (_, index) => ({
    x: findSide(index),
    y: (index + 0.5) * rowHeight,
  }));

  return points.reduce((path, { x, y }, index) => {
    const previous = points[index - 1];

    if (!previous) {
      return `M ${x.toString()} ${y.toString()}`;
    }

    const middle = ((previous.y + y) / 2).toString();

    return `${path} C ${previous.x.toString()} ${middle}, ${x.toString()} ${middle}, ${x.toString()} ${y.toString()}`;
  }, '');
}
