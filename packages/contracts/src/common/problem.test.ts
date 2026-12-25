import { describe, expect, it } from 'vitest';

import { problemSchema } from './problem.ts';

describe('problemSchema', () => {
  // The three examples of docs/context/backend/http.md §6
  it.each([
    { status: 409, code: 'attempt.already_submitted', requestId: 'request-1' },
    {
      status: 400,
      code: 'request.invalid',
      fields: [{ path: 'answer', code: 'too_big' }],
      requestId: 'request-1',
    },
    { status: 403, code: 'entitlement.required', meta: { feature: 'level_exam' }, requestId: 'request-1' },
  ])('accepts a $status problem with code $code', (problem) => {
    const parsedProblem = problemSchema.parse(problem);

    expect(parsedProblem).toEqual(problem);
  });

  it.each([
    { reason: 'a success status', problem: { status: 200, code: 'request.invalid', requestId: 'request-1' } },
    { reason: 'a code without a context', problem: { status: 400, code: 'invalid', requestId: 'request-1' } },
    { reason: 'a missing request id', problem: { status: 400, code: 'request.invalid' } },
  ])('rejects $reason', ({ problem }) => {
    const parsedProblem = problemSchema.safeParse(problem);

    expect(parsedProblem.success).toBe(false);
  });
});
