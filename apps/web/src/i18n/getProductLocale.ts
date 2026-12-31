import 'server-only';

import { cookies, headers } from 'next/headers';

import { resolveProductLocale } from './resolveProductLocale';
import type { AppLocale } from './routing';

const localeCookieName = 'NEXT_LOCALE';

export async function getProductLocale(): Promise<AppLocale> {
  const [requestCookies, requestHeaders] = await Promise.all([cookies(), headers()]);

  return resolveProductLocale(requestCookies.get(localeCookieName)?.value, requestHeaders.get('accept-language'));
}
