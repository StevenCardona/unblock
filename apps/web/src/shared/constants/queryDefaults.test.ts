import { describe, expect, it } from 'vitest';

import { ApiError } from '@/shared/api/ApiError';

import { shouldRetryQuery } from './queryDefaults';

describe('shouldRetryQuery', () => {
  it.each([
    { status: 404, failureCount: 0, expected: false },
    { status: 503, failureCount: 0, expected: true },
    { status: 0, failureCount: 1, expected: true },
    { status: 503, failureCount: 2, expected: false },
  ])('gives $expected for status $status after $failureCount failures', ({ status, failureCount, expected }) => {
    const error = new ApiError({ status, code: 'server.unexpected' });

    expect(shouldRetryQuery(failureCount, error)).toBe(expected);
  });
});
