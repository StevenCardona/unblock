import type { Route } from 'next';

import { routing, type AppLocale } from '@/i18n/routing';

/** Address of a public page in one language: `/terms` in Spanish, `/en/terms` in English. */
export function buildPublicPath(locale: AppLocale, path: string): Route {
  if (locale === routing.defaultLocale) {
    return path as Route;
  }

  return (path === '/' ? `/${locale}` : `/${locale}${path}`) as Route;
}
