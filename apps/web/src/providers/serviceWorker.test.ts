import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

import { describe, expect, it, vi } from 'vitest';

type Listener = (event: object) => void;

const origin = 'https://app.example';

/** Runs the real `public/sw.js` with stand-ins for what the browser gives it. */
function startServiceWorker() {
  const listeners = new Map<string, Listener>();
  const showNotification = vi.fn();
  const openWindow = vi.fn();
  const self = {
    location: { origin },
    clients: { openWindow },
    registration: { showNotification },
    addEventListener: (type: string, listener: Listener) => listeners.set(type, listener),
  };
  runInNewContext(readFileSync('public/sw.js', 'utf8'), { self, URL });

  return {
    showNotification,
    openWindow,
    send: (type: string, event: object) => listeners.get(type)?.({ waitUntil: vi.fn(), ...event }),
  };
}

describe('service worker', () => {
  it('shows a push and keeps where it leads', () => {
    const { send, showNotification } = startServiceWorker();
    const push = { title: 'Tu plan de hoy', body: '10 minutos', url: '/map', notificationId: 'n-1' };

    send('push', { data: { json: () => push } });

    expect(showNotification).toHaveBeenCalledWith('Tu plan de hoy', {
      body: '10 minutos',
      icon: '/icons/icon-192.png',
      data: { url: '/map', notificationId: 'n-1' },
    });
  });

  it('opens the page of a notification with its entry marker', () => {
    const { send, openWindow } = startServiceWorker();

    send('notificationclick', { notification: { close: vi.fn(), data: { url: '/map', notificationId: 'n-1' } } });

    expect(openWindow).toHaveBeenCalledWith(`${origin}/map?from=push&n=n-1`);
  });

  it('never opens another site', () => {
    const { send, openWindow } = startServiceWorker();
    const data = { url: 'https://other.example/', notificationId: 'n-1' };

    send('notificationclick', { notification: { close: vi.fn(), data } });

    expect(openWindow).not.toHaveBeenCalled();
  });

  it.each(['/api/me', '/map?_rsc=1', '/icons/icon-192.png'])('leaves %s to the browser', (path) => {
    const { send } = startServiceWorker();
    const respondWith = vi.fn();

    send('fetch', { request: { url: `${origin}${path}`, mode: 'cors' }, respondWith });

    expect(respondWith).not.toHaveBeenCalled();
  });
});
