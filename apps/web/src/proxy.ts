import { getSessionCookie } from 'better-auth/cookies';
import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';

import { routing } from '@/i18n/routing';
import { routes } from '@/shared/constants/routes';
import { sessionCookiePrefix } from '@/shared/constants/sessionCookiePrefix';

const handlePublicLocale = createMiddleware(routing);
const productPaths = [routes.map(), routes.onboarding(), routes.avatar()];

/**
 * Locale of the public pages, and a quick exit for visitors without a session cookie on the product ones. The cookie may
 * be old: `SessionGate` and the API check it.
 */
export function proxy(request: NextRequest): NextResponse {
  const isProductPage = productPaths.some((path) => request.nextUrl.pathname.startsWith(path));

  if (!isProductPage) {
    return handlePublicLocale(request);
  }
  if (getSessionCookie(request, { cookiePrefix: sessionCookiePrefix }) === null) {
    return NextResponse.redirect(new URL(routes.signIn(), request.nextUrl));
  }

  return NextResponse.next();
}

// Next.js reads the matcher at build time, so every public path and every product path is written here
export const config = {
  matcher: ['/', '/es', '/en', '/(terms|privacy)', '/(es|en)/(terms|privacy)', '/map/:path*', '/onboarding', '/avatar'],
};
