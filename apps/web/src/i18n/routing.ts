import { defineRouting } from 'next-intl/routing';

/** Public pages only: Spanish at `/`, English at `/en` (D-52). Product pages have no locale in the URL. */
export const routing = defineRouting({
  locales: ['es', 'en'],
  defaultLocale: 'es',
  localePrefix: 'as-needed',
  // A URL always shows the same language, for people and for search engines
  localeDetection: false,
  localeCookie: false,
  // buildMetadata writes the hreflang links
  alternateLinks: false,
});

export type AppLocale = (typeof routing.locales)[number];
