import * as nextRootParams from 'next/root-params';

// Next.js 16.5 does not generate this type when another root layout sits in a route group, such as `(product)`
const rootParams = nextRootParams as { locale: () => Promise<string | undefined> };

/** The `[locale]` part of the address, still unchecked. `undefined` on product pages, which have none. */
export function getUrlLocale(): Promise<string | undefined> {
  return rootParams.locale();
}
