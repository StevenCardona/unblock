import 'server-only';

import { toApiError } from './toApiError';

/** Waits for a call of the web server to the API and gives its body, or throws an `ApiError`. */
export async function readApiResponse(request: Promise<Response>): Promise<unknown> {
  let response: Response;

  try {
    response = await request;
  } catch {
    // The API could not be reached: status 0, as in the browser client
    throw toApiError(0, undefined);
  }

  const responseBody = await parseJson(response);
  if (!response.ok) {
    throw toApiError(response.status, responseBody);
  }

  return responseBody;
}

async function parseJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    // An empty or non-JSON body, for example 204
    return undefined;
  }
}
