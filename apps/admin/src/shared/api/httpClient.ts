import axios, { isAxiosError, type AxiosRequestConfig } from 'axios';

import type { ApiClient } from './ApiClient';
import { toApiError } from './toApiError';

async function send<ResponseBody>(request: AxiosRequestConfig): Promise<ResponseBody> {
  try {
    const response = await axios.request<ResponseBody>(request);

    return response.data;
  } catch (error) {
    if (isAxiosError(error)) {
      // Without a response the request never reached the API: status 0
      throw toApiError(error.response?.status ?? 0, error.response?.data);
    }
    throw error;
  }
}

/** Browser client. Calls `/api/*` on the panel's own domain; Next.js forwards it to the API. */
export const httpClient: ApiClient = {
  get: (path) => send({ method: 'get', url: path }),
  post: (path, body) => send({ method: 'post', url: path, data: body }),
  put: (path, body) => send({ method: 'put', url: path, data: body }),
  patch: (path, body) => send({ method: 'patch', url: path, data: body }),
  delete: (path) => send({ method: 'delete', url: path }),
};
