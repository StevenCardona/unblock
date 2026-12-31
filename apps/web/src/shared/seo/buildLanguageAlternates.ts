import { routing } from '@/i18n/routing';

import { buildPublicPath } from './buildPublicPath';
import { siteConfig } from './siteConfig';

/** The same public page in every language, plus the one for any other language (hreflang). */
export function buildLanguageAlternates(path: string): Record<string, string> {
  const alternates = routing.locales.map((locale) => [locale, buildAbsoluteUrl(buildPublicPath(locale, path))]);

  return {
    ...(Object.fromEntries(alternates) as Record<string, string>),
    'x-default': buildAbsoluteUrl(buildPublicPath(routing.defaultLocale, path)),
  };
}

function buildAbsoluteUrl(path: string): string {
  return new URL(path, siteConfig.url).href;
}
