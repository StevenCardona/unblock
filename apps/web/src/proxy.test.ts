import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';

import { proxy } from './proxy';

function visit(path: string, cookie = '') {
  return proxy(new NextRequest(`http://localhost:3002${path}`, { headers: { cookie } }));
}

describe('proxy', () => {
  it.each(['/map', '/onboarding', '/avatar'])('sends a visitor without a session from %s to the sign-in', (path) => {
    expect(visit(path).headers.get('location')).toBe('http://localhost:3002/sign-in');
  });

  it.each(['unblock.session_token=abc', '__Secure-unblock.session_token=abc'])('lets %s through', (cookie) => {
    expect(visit('/map', cookie).headers.get('location')).toBeNull();
  });

  it.each([
    { path: '/terms', rewrite: 'http://localhost:3002/es/terms' },
    { path: '/en/privacy', rewrite: null },
  ])('shows $path to everyone in the language of its URL', ({ path, rewrite }) => {
    const response = visit(path);

    expect(response.headers.get('location')).toBeNull();
    expect(response.headers.get('x-middleware-rewrite')).toBe(rewrite);
  });
});
