import 'server-only';

import { cookies } from 'next/headers';

import { env } from '@/env';

import type { ApiClient } from './ApiClient';
import { toApiError } from './toApiError';

async function parseJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    // An empty or non-JSON body, for example 204
    return undefined;
  }
}

async function callApi(method: string, path: string, body: unknown): Promise<Response> {
  const requestCookies = await cookies();

  try {
    return await fetch(new URL(path, env.API_URL), {
      method,
      headers: { 'content-type': 'application/json', cookie: requestCookies.toString() },
      cache: 'no-store',
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
  } catch {
    // The API could not be reached: status 0, as in the browser client
    throw toApiError(0, undefined);
  }
}

async function send<ResponseBody>(method: string, path: string, body?: unknown): Promise<ResponseBody> {
  const response = await callApi(method, path, body);
  const responseBody = await parseJson(response);
  if (!response.ok) {
    throw toApiError(response.status, responseBody);
  }

  // The caller names the contract type of the endpoint
  return responseBody as ResponseBody;
}

/** Server client. Calls the API directly with the visitor's cookies and never caches. */
export const serverApi: ApiClient = {
  get: (path) => send('GET', path),
  post: (path, body) => send('POST', path, body),
  put: (path, body) => send('PUT', path, body),
  patch: (path, body) => send('PATCH', path, body),
  delete: (path) => send('DELETE', path),
};
