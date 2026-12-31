# Frontend — PWA

The web is an installable PWA with web push; no offline data in the MVP (D-26, KB 16 §1, KB 10 §1). The service worker is our own short file, without a library (D-80).

---

## 1. Pieces

| Piece | File | Notes |
| --- | --- | --- |
| Manifest | `app/manifest.ts` | Name, short name, `start_url: /map`, `display: standalone`, theme and background colours from tokens, icons 192/512 + maskable (S06), `lang`. One file for everyone, in Spanish |
| Service worker | `public/sw.js`, plain JavaScript | Asks the network first, always. Keeps only `/offline` and the files its HTML names; **never** `/api/*` or other pages. `push` and `notificationclick` handlers |
| Registration | `providers/ServiceWorkerRegistration.tsx` | In the product layout, so a visitor of the public pages does not get it |
| Offline page | `app/(product)/offline/page.tsx` | "Sin conexión" friendly screen (KB 16 §4 #21). It appears at the address that did not load, and reloads it when the connection returns |
| Install prompt | `modules/notifications/components/InstallPrompt.tsx` | Suggested after the **second session** (KB 16 §1); uses `beforeinstallprompt` on Chrome/Edge/Android; iPhone and iPad show `IosInstallGuide`. Sessions are counted in this browser until S37; after an answer it does not come back |
| Push subscription | `modules/notifications/hooks/usePushSubscription.ts` | Permission asked only after a clear in-app explanation; iPhone requires the app installed first (guide before asking) |

## 2. Rules

- The service worker is registered only in production builds (`pnpm build` + `pnpm start` to try it on `localhost`), never in `next dev`.
- A new deploy activates the new service worker on the next navigation (`skipWaiting` + `clients.claim`). Every page load also saves the offline screen again, so it follows the current language and design, and removes the files of earlier versions.
- `notificationclick` only opens addresses of our own site, and opens the target URL with an entry marker (`?from=push&n=<notificationId>`) so analytics can attribute the session (S37).
- Push payloads contain only the text to show and the target URL — never personal data beyond what the notification displays.
- Phones need HTTPS for push and install: locally use a tunnel or dev HTTPS (S34 decides and documents the method).

## 3. Verification

S09 checked in desktop Chrome: installability (Chrome's own check, since Lighthouse no longer has a PWA category), install and open in its own window, the offline screen with the server stopped, the contents of the cache and the change of version. `serviceWorker.test.ts` runs the real `sw.js` for push, clicks and what it must not touch.

S34 checks push and installation on Chrome, Edge, Firefox, Android and an installed iPhone, which need HTTPS.
