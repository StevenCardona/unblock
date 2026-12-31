import { hasLocale } from 'next-intl';

import { routing, type AppLocale } from './routing';

/** The saved language wins; without one, the first language of the browser that the app speaks. */
export function resolveProductLocale(savedLocale: string | undefined, acceptLanguage: string | null): AppLocale {
  if (hasLocale(routing.locales, savedLocale)) {
    return savedLocale;
  }

  const browserLocales = (acceptLanguage ?? '').split(',').map((entry) => entry.trim().slice(0, 2).toLowerCase());

  return browserLocales.find((locale) => hasLocale(routing.locales, locale)) ?? routing.defaultLocale;
}
