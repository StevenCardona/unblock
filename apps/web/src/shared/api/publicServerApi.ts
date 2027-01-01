import 'server-only';

import { env } from '@/env';

import type { ApiClient } from './ApiClient';
import { readApiResponse } from './readApiResponse';

/** Server client for public data. It sends no cookies, so its answers can be cached for everyone. */
export const publicServerApi: Pick<ApiClient, 'get'> = {
  get: async <ResponseBody>(path: string) =>
    // The caller names the contract type of the endpoint
    (await readApiResponse(fetch(new URL(path, env.API_URL)))) as ResponseBody,
};
