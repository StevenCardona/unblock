import 'server-only';

import type { Me } from '@unblock/contracts/profile/me';
import { getSessionCookie } from 'better-auth/cookies';
import { headers } from 'next/headers';

import { meQueryOptions } from '@/modules/profile/hooks/meQueryOptions';
import { ApiError } from '@/shared/api/ApiError';
import { getQueryClient } from '@/shared/api/getQueryClient';
import { serverApi } from '@/shared/api/serverApi';
import { sessionCookiePrefix } from '@/shared/constants/sessionCookiePrefix';

type Session = { status: 'guest' } | { status: 'blocked' } | { status: 'signed-in'; me: Me };

/** Asks the API who the visitor is. Any other failure of the API is thrown. */
export async function readSession(): Promise<Session> {
  if (getSessionCookie(new Headers(await headers()), { cookiePrefix: sessionCookiePrefix }) === null) {
    return { status: 'guest' };
  }

  try {
    return { status: 'signed-in', me: await getQueryClient().query(meQueryOptions(serverApi)) };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return { status: 'guest' };
    }
    if (error instanceof ApiError && error.code === 'account.blocked') {
      return { status: 'blocked' };
    }
    throw error;
  }
}
