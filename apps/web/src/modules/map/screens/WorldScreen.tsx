'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowLeft, Lock } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/cn';
import { GuideIntro } from '@/modules/map/components/GuideIntro';
import { PlacementCallToAction } from '@/modules/map/components/PlacementCallToAction';
import { StagePath } from '@/modules/map/components/StagePath';
import { worldQueryOptions } from '@/modules/map/hooks/worldQueryOptions';
import { httpClient } from '@/shared/api/httpClient';
import { routes } from '@/shared/constants/routes';

type WorldScreenProps = {
  worldKey: string;
};

/** A world with its guide, stages and final challenge (KB 16 §4 #10). */
export function WorldScreen({ worldKey }: WorldScreenProps) {
  const translate = useTranslations('map');
  const { data: world } = useSuspenseQuery(worldQueryOptions(httpClient, worldKey));
  const isLocked = world.lockReason !== null;

  return (
    <div className="flex flex-col gap-4">
      <Link
        href={routes.map()}
        className="inline-flex min-h-tap items-center gap-2 self-start font-semibold text-ink-soft no-underline hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-5" />
        {translate('world.back')}
      </Link>

      <header className="flex items-center gap-5 rounded-xl bg-night p-5 text-night-text max-md:flex-col max-md:text-center md:px-6">
        <Image
          src={`/worlds/${world.illustrationKey}.svg`}
          alt=""
          width={80}
          height={80}
          className={cn('shrink-0', isLocked && 'grayscale')}
        />
        <div className="flex-1">
          <p className="text-micro font-bold tracking-wider text-night-muted uppercase">
            {translate('world.position', {
              position: world.position,
              total: world.worldsCount,
              level: world.cefrLevel,
            })}
          </p>
          <h1 className="text-h1 text-white">{world.name}</h1>
          <p className="text-small">{world.description}</p>
        </div>
        {isLocked && (
          <p className="inline-flex items-center gap-2 rounded-pill bg-white/10 px-3 py-1 text-small font-bold text-white">
            <Lock aria-hidden className="size-4" />
            {translate('locked')}
          </p>
        )}
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
        <aside aria-label={translate('nextSteps')} className="flex flex-col gap-4 lg:order-last">
          <GuideIntro guide={world.guide} />
          {world.lockReason === 'explore_mode' && <PlacementCallToAction />}
        </aside>
        <section aria-labelledby="stages-title" className="rounded-xl border border-border bg-card px-4 py-8">
          <h2 id="stages-title" className="text-center text-h3">
            {translate('world.stages')}
          </h2>
          {world.lockReason === 'explore_mode' && (
            <p className="mt-1 text-center text-small text-ink-soft">{translate('world.exploreMode')}</p>
          )}
          <div className="mt-8">
            <StagePath stages={world.stages} />
          </div>
        </section>
      </div>
    </div>
  );
}
