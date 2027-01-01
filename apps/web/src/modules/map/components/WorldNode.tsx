import type { SeasonMapResponse } from '@unblock/contracts/curriculum/season-map';
import { Lock } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/cn';
import { routes } from '@/shared/constants/routes';

type WorldNodeProps = {
  world: SeasonMapResponse['worlds'][number];
};

/** A world of the map. A locked one can be visited too. */
export function WorldNode({ world }: WorldNodeProps) {
  const translate = useTranslations('map');
  const isLocked = world.lockReason !== null;

  return (
    <Link
      href={routes.world(world.key)}
      className="group flex w-36 flex-col items-center gap-2 rounded-xl text-center no-underline"
    >
      <span className="relative grid size-26 place-items-center rounded-xl border-3 border-card bg-card shadow-raised transition-transform duration-(--duration-base) ease-spring group-hover:-translate-y-1">
        <Image
          src={`/worlds/${world.illustrationKey}.svg`}
          alt=""
          width={84}
          height={84}
          loading="eager"
          className={cn(isLocked && 'opacity-45 grayscale')}
        />
        {isLocked && (
          <span className="absolute -top-2 -right-2 grid size-8 place-items-center rounded-pill border-3 border-card bg-ink-soft text-white">
            <Lock aria-hidden className="size-4" />
          </span>
        )}
      </span>
      <span
        className={cn(
          'rounded-pill bg-card px-3 py-1 font-display text-small font-bold shadow-xs',
          isLocked ? 'text-ink-soft' : 'text-ink',
        )}
      >
        {world.name}
        {isLocked && <span className="sr-only">. {translate('locked')}</span>}
      </span>
    </Link>
  );
}
