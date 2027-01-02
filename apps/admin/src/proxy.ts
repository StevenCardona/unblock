import { getSessionCookie } from 'better-auth/cookies';
import { NextResponse, type NextRequest } from 'next/server';

import { routes } from '@/shared/constants/routes';
import { sessionCookiePrefix } from '@/shared/constants/sessionCookiePrefix';

/** A quick exit for visitors without a session cookie. The cookie may be old: `SessionGate` and the API check it. */
export function proxy(request: NextRequest): NextResponse {
  if (getSessionCookie(request, { cookiePrefix: sessionCookiePrefix }) === null) {
    return NextResponse.redirect(new URL(routes.signIn(), request.nextUrl));
  }

  return NextResponse.next();
}

// Next.js reads the matcher at build time, so every path of the panel is written here
export const config = { matcher: ['/', '/admins', '/audit'] };
