import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';

import { getProductLocale } from './getProductLocale';
import { getUrlLocale } from './getUrlLocale';
import { routing, type AppLocale } from './routing';

/** Public pages take the locale from the URL; product pages, which have none, from the visitor. */
async function resolveLocale(): Promise<AppLocale> {
  const urlLocale = await getUrlLocale();
  if (urlLocale === undefined) {
    return getProductLocale();
  }

  // An address such as `/foo` has no `/en`, so its not-found page is in Spanish
  return hasLocale(routing.locales, urlLocale) ? urlLocale : routing.defaultLocale;
}

export default getRequestConfig(async ({ locale: requestedLocale }) => {
  const locale = hasLocale(routing.locales, requestedLocale) ? requestedLocale : await resolveLocale();
  const messages = (await import(`../../messages/${locale}.json`)) as { default: Record<string, unknown> };

  // Learner days arrive already computed by the API, so no date is formatted in another timezone
  return { locale, messages: messages.default, timeZone: 'UTC' };
});
