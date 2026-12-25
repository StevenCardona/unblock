import { describe, expect, it } from 'vitest';

import { globalErrorCodeSchema } from './error-code.ts';
import { problemSchema } from './problem.ts';

describe('globalErrorCodeSchema', () => {
  it.each(globalErrorCodeSchema.options)('accepts %s as the code of a problem', (code) => {
    const parsedProblem = problemSchema.safeParse({ status: 400, code, requestId: 'request-1' });

    expect(parsedProblem.success).toBe(true);
  });

  it('rejects an unknown code', () => {
    const parsedCode = globalErrorCodeSchema.safeParse('request.unknown');

    expect(parsedCode.success).toBe(false);
  });
});
