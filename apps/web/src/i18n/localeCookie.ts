import type { AppLocale } from './routing';

/** Language of the product pages, which have none in the URL. The name is the one next-intl uses. */
export const localeCookieName = 'NEXT_LOCALE';

const secondsPerYear = 365 * 24 * 60 * 60;

/** Browser only. */
export function saveLocaleCookie(locale: AppLocale): void {
  document.cookie = `${localeCookieName}=${locale}; path=/; max-age=${secondsPerYear.toString()}; samesite=lax`;
}

/** Browser only. */
export function hasLocaleCookie(): boolean {
  return document.cookie.split('; ').some((cookie) => cookie.startsWith(`${localeCookieName}=`));
}
