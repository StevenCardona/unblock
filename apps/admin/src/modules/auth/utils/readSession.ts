import 'server-only';

import type { AdminMe } from '@unblock/contracts/admin/admin-account';
import { getSessionCookie } from 'better-auth/cookies';
import { headers } from 'next/headers';

import { adminMeQueryOptions } from '@/modules/auth/hooks/adminMeQueryOptions';
import { ApiError } from '@/shared/api/ApiError';
import { getQueryClient } from '@/shared/api/getQueryClient';
import { serverApi } from '@/shared/api/serverApi';
import { sessionCookiePrefix } from '@/shared/constants/sessionCookiePrefix';

/**
 * Asks the API who is using the panel. `undefined` without a session, or with one that cannot open the panel, such as the
 * one of a sign-in left before the authenticator app. Any other failure of the API is thrown.
 */
export async function readSession(): Promise<AdminMe | undefined> {
  if (getSessionCookie(new Headers(await headers()), { cookiePrefix: sessionCookiePrefix }) === null) {
    return undefined;
  }

  try {
    return await getQueryClient().query(adminMeQueryOptions(serverApi));
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      return undefined;
    }
    throw error;
  }
}
