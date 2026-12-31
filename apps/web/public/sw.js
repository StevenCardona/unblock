// Service worker: offline screen and push notifications (docs/context/frontend/pwa.md).
// It always asks the network first and only keeps the offline screen: never API answers or other pages.

const offlineCacheName = 'offline-screen';
const offlinePath = '/offline';

/** Saves the offline screen with the styles, fonts, scripts and images its HTML names. */
async function saveOfflineScreen() {
  const response = await fetch(offlinePath, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`The offline screen answered ${response.status}`);
  }

  const html = await response.clone().text();
  const assetPaths = new Set(html.match(/\/(?:_next\/static|states)\/[\w./~-]+\.\w+/g));

  const cache = await caches.open(offlineCacheName);
  await cache.addAll([...assetPaths]);
  await cache.put(offlinePath, response);

  // Files of earlier versions of the web
  for (const savedRequest of await cache.keys()) {
    const { pathname } = new URL(savedRequest.url);
    if (pathname !== offlinePath && !assetPaths.has(pathname)) {
      await cache.delete(savedRequest);
    }
  }
}

/** The language or the design may have changed since the last visit. A failure keeps the copy already saved. */
async function refreshOfflineScreen() {
  try {
    await saveOfflineScreen();
  } catch {
    // The next page load tries again
  }
}

async function openPage(event) {
  try {
    const response = await fetch(event.request);
    event.waitUntil(refreshOfflineScreen());

    return response;
  } catch {
    return findSaved(offlinePath);
  }
}

async function loadAsset(request) {
  try {
    return await fetch(request);
  } catch {
    return findSaved(request);
  }
}

async function findSaved(request) {
  const savedResponse = await caches.match(request, { ignoreVary: true });

  return savedResponse ?? Response.error();
}

self.addEventListener('install', (event) => {
  // A new version takes over at once instead of waiting for every tab to close
  self.skipWaiting();
  event.waitUntil(saveOfflineScreen());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.mode === 'navigate') {
    event.respondWith(openPage(event));
  } else if (url.origin === self.location.origin && /^\/(_next\/static|states)\//.test(url.pathname)) {
    event.respondWith(loadAsset(event.request));
  }
});

self.addEventListener('push', (event) => {
  const { title, body, url, notificationId } = event.data.json();

  event.waitUntil(
    self.registration.showNotification(title, { body, icon: '/icons/icon-192.png', data: { url, notificationId } }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const { url, notificationId } = event.notification.data;
  const target = new URL(url, self.location.origin);
  // A notification only opens our own pages
  if (target.origin !== self.location.origin) {
    return;
  }
  // Tells which notification brought the learner back (S37)
  target.searchParams.set('from', 'push');
  target.searchParams.set('n', notificationId);

  event.waitUntil(self.clients.openWindow(target.href));
});
