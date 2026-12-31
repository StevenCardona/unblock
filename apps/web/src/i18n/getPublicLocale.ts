import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';

import { getUrlLocale } from './getUrlLocale';
import { routing, type AppLocale } from './routing';

/**
 * Language in the URL of a public page. `[locale]` also catches addresses such as `/foo`, so every page and
 * `generateMetadata` under it reads the language here: an unknown one shows the not-found screen.
 */
export async function getPublicLocale(): Promise<AppLocale> {
  const urlLocale = await getUrlLocale();
  if (!hasLocale(routing.locales, urlLocale)) {
    notFound();
  }

  return urlLocale;
}
