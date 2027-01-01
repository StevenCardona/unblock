import { useTranslations } from 'next-intl';

import { cn } from '@/lib/cn';

import { PlacementButton } from './PlacementButton';

type PlacementCallToActionProps = {
  className?: string;
};

/** Card of the explore mode: why everything is locked and how to open it (KB 04 §3.1). */
export function PlacementCallToAction({ className }: PlacementCallToActionProps) {
  const translate = useTranslations('map.placement');

  return (
    <section className={cn('flex flex-col gap-3 rounded-lg bg-night p-5 text-night-text shadow-raised', className)}>
      <h2 className="text-h3 text-white">{translate('title')}</h2>
      <p className="text-small">{translate('description')}</p>
      <PlacementButton />
    </section>
  );
}
