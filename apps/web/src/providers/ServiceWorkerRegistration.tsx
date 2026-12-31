'use client';

import { useEffect } from 'react';

/** Turns on `public/sw.js`. Only in production builds: in development it would get in the way of reloads. */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) {
      return;
    }

    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Some private windows forbid it; the web works the same, without offline screen or push
    });
  }, []);

  return null;
}
