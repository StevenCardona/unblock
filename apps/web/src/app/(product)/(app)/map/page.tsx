import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { buildPrivateMetadata } from '@/shared/seo/buildMetadata';

export function generateMetadata(): Promise<Metadata> {
  return buildPrivateMetadata('map.metaTitle');
}

/** Empty page to see the shell while developing; S15 builds the map. */
export default async function MapPage() {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }

  const translate = await getTranslations('map');

  return <h1 className="text-h1">{translate('title')}</h1>;
}
