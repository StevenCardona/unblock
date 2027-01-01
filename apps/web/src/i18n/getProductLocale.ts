import 'server-only';

import { cookies, headers } from 'next/headers';

import { localeCookieName } from './localeCookie';
import { resolveProductLocale } from './resolveProductLocale';
import type { AppLocale } from './routing';

export async function getProductLocale(): Promise<AppLocale> {
  const [requestCookies, requestHeaders] = await Promise.all([cookies(), headers()]);

  return resolveProductLocale(requestCookies.get(localeCookieName)?.value, requestHeaders.get('accept-language'));
}
