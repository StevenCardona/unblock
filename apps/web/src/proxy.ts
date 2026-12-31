import createMiddleware from 'next-intl/middleware';

import { routing } from '@/i18n/routing';

/** Locale routing of the public pages. Product paths never go through it. */
export const proxy = createMiddleware(routing);

// Next.js reads the matcher at build time, so every public path is written here
export const config = {
  matcher: ['/', '/es', '/en'],
};
