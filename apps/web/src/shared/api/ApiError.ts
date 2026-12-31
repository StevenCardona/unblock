import type { Problem } from '@unblock/contracts/common/problem';

/** Any failed call to the API, with the shape the API itself answers (backend/http.md §6). */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: NonNullable<Problem['fields']>;
  readonly meta: NonNullable<Problem['meta']>;
  readonly requestId: string | undefined;

  constructor(problem: { status: number; code: string } & Partial<Problem>) {
    super(problem.code);
    this.name = 'ApiError';
    this.status = problem.status;
    this.code = problem.code;
    this.fields = problem.fields ?? [];
    this.meta = problem.meta ?? {};
    this.requestId = problem.requestId;
  }
}
