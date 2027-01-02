import { problemSchema } from '@unblock/contracts/common/problem';

import { ApiError } from './ApiError';

/** Reads the body of a failed response. Anything that did not come from our API counts as unavailable. */
export function toApiError(status: number, responseBody: unknown): ApiError {
  const problem = problemSchema.safeParse(responseBody);
  if (!problem.success) {
    return new ApiError({ status, code: 'server.unavailable' });
  }

  return new ApiError(problem.data);
}
