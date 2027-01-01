// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

import { signIn, verifyEmail } from './authApi';

// Better Auth keeps the `fetch` that exists when it is imported
const fetchMock = vi.hoisted(() => {
  const mock = vi.fn<typeof fetch>();
  vi.stubGlobal('fetch', mock);

  return mock;
});

const credentials = { email: 'ana@example.com', password: 'three long words' };

afterEach(() => {
  fetchMock.mockReset();
});

describe('authApi', () => {
  it('asks for the code when the API wants the second step', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ twoFactorRedirect: true }));
    fetchMock.mockResolvedValueOnce(Response.json({ status: true }));

    await expect(signIn(credentials)).resolves.toBe('code-sent');
    expect(fetchMock.mock.calls.map(([url]) => new URL(url as string | URL).pathname)).toEqual([
      '/api/auth/sign-in/email',
      '/api/auth/two-factor/send-otp',
    ]);
  });

  it.each([
    {
      source: 'Better Auth',
      answer: { status: 400, body: { code: 'INVALID_OTP', message: 'Invalid OTP' } },
      expected: { status: 400, code: 'INVALID_OTP' },
    },
    {
      source: 'our own API',
      answer: { status: 429, body: { status: 429, code: 'request.rate_limited', requestId: 'request-1' } },
      expected: { status: 429, code: 'request.rate_limited' },
    },
  ])('turns an error of $source into an ApiError', async ({ answer, expected }) => {
    fetchMock.mockResolvedValue(Response.json(answer.body, { status: answer.status }));

    await expect(verifyEmail({ email: credentials.email, code: '042137' })).rejects.toMatchObject(expected);
  });

  it('says the API is unavailable when the call never arrives', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(signIn(credentials)).rejects.toMatchObject({ status: 0, code: 'server.unavailable' });
  });
});
