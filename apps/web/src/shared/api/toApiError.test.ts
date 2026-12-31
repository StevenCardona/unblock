import { describe, expect, it } from 'vitest';

import { toApiError } from './toApiError';

describe('toApiError', () => {
  it('keeps the code, fields and request id of an API problem', () => {
    const error = toApiError(400, {
      status: 400,
      code: 'request.invalid',
      fields: [{ path: 'answer', code: 'too_big' }],
      requestId: 'request-1',
    });

    expect(error).toMatchObject({
      status: 400,
      code: 'request.invalid',
      fields: [{ path: 'answer', code: 'too_big' }],
      requestId: 'request-1',
    });
  });

  it('treats a body that is not a problem as an unavailable server', () => {
    const error = toApiError(502, '<html>Bad gateway</html>');

    expect(error).toMatchObject({ status: 502, code: 'server.unavailable' });
  });
});
