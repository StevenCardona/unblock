import 'server-only';

import { cookies } from 'next/headers';

import { env } from '@/env';

import type { ApiClient } from './ApiClient';
import { readApiResponse } from './readApiResponse';

async function send<ResponseBody>(method: string, path: string, body?: unknown): Promise<ResponseBody> {
  const requestCookies = await cookies();
  const request = fetch(new URL(path, env.API_URL), {
    method,
    headers: { 'content-type': 'application/json', cookie: requestCookies.toString() },
    cache: 'no-store',
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });

  // The caller names the contract type of the endpoint
  return (await readApiResponse(request)) as ResponseBody;
}

/** Server client. Calls the API directly with the visitor's cookies and never caches. */
export const serverApi: ApiClient = {
  get: (path) => send('GET', path),
  post: (path, body) => send('POST', path, body),
  put: (path, body) => send('PUT', path, body),
  patch: (path, body) => send('PATCH', path, body),
  delete: (path) => send('DELETE', path),
};
