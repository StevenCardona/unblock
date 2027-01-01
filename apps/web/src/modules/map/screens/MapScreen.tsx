'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { ChevronRight, Smile } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { AvatarFigure } from '@/modules/avatar/components/AvatarFigure/AvatarFigure';
import { avatarQueryOptions } from '@/modules/avatar/hooks/avatarQueryOptions';
import { PlacementButton } from '@/modules/map/components/PlacementButton';
import { PlacementCallToAction } from '@/modules/map/components/PlacementCallToAction';
import { SeasonMap } from '@/modules/map/components/SeasonMap';
import { seasonMapQueryOptions } from '@/modules/map/hooks/seasonMapQueryOptions';
import { httpClient } from '@/shared/api/httpClient';
import { routes } from '@/shared/constants/routes';

/** Home of the app (KB 16 §4 #9): the season, and what to do next. */
export function MapScreen() {
  const translate = useTranslations('map');
  const { data: seasonMap } = useSuspenseQuery(seasonMapQueryOptions(httpClient));
  const { data: avatar } = useSuspenseQuery(avatarQueryOptions(httpClient));

  return (
    <div className="max-lg:pb-24">
      <div aria-hidden className="fixed inset-0 -z-10 bg-map" />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-4">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-micro font-bold tracking-wider text-brand-text uppercase">
                {translate('season', { level: seasonMap.cefrLevel })}
              </p>
              <h1 className="text-h1">{translate('title')}</h1>
            </div>
            {seasonMap.isExploreMode && (
              <p className="rounded-pill bg-card px-3 py-1 font-display text-small font-bold text-brand-text shadow-xs">
                {translate('levelPending')}
              </p>
            )}
          </header>
          <SeasonMap
            worlds={seasonMap.worlds}
            character={
              <AvatarFigure
                config={avatar.config}
                label={translate('character')}
                className="size-16 rounded-pill border-3 border-card shadow-raised motion-safe:animate-float"
              />
            }
          />
        </div>

        <aside aria-label={translate('nextSteps')} className="sticky top-24 flex flex-col gap-4 max-lg:static">
          {seasonMap.isExploreMode && <PlacementCallToAction className="max-lg:hidden" />}
          <Link
            href={routes.avatar()}
            className="flex min-h-tap items-center gap-3 rounded-lg border border-border bg-card p-4 font-semibold text-ink no-underline shadow-card hover:bg-brand-tint"
          >
            <Smile aria-hidden className="size-5 text-brand-text" />
            <span className="flex-1">{translate('editCharacter')}</span>
            <ChevronRight aria-hidden className="size-5 text-ink-soft" />
          </Link>
        </aside>
      </div>

      {seasonMap.isExploreMode && (
        <section
          aria-label={translate('placement.title')}
          className="fixed inset-x-3 bottom-20 z-20 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-night p-3 text-night-text shadow-raised lg:hidden"
        >
          <p className="min-w-40 flex-1 text-small font-semibold">{translate('placement.short')}</p>
          <PlacementButton />
        </section>
      )}
    </div>
  );
}
