# Frontend — PWA

The web is an installable PWA with web push; no offline data in the MVP (D-26, KB 16 §1, KB 10 §1). Library: Serwist (`@serwist/next`).

---

## 1. Pieces

| Piece | File | Notes |
| --- | --- | --- |
| Manifest | `app/manifest.ts` | Name, short name, `start_url: /map`, `display: standalone`, theme and background colours from tokens, icons 192/512 + maskable (S06), `lang` |
| Service worker | `app/sw.ts` (Serwist) | Precache static assets only; **never** cache `/api/*` or product HTML; offline fallback to `/offline`; `push` and `notificationclick` handlers |
| Offline page | `app/(product)/offline/page.tsx` | "Sin conexión" friendly screen (KB 16 §4 #21) |
| Install prompt | `modules/notifications/components/InstallPrompt.tsx` | Suggested after the **second session** (KB 16 §1); uses `beforeinstallprompt` on Chrome/Edge/Android; iPhone shows the "Añadir a pantalla de inicio" guide |
| Push subscription | `modules/notifications/hooks/usePushSubscription.ts` | Permission asked only after a clear in-app explanation; iPhone requires the app installed first (guide before asking) |

## 2. Rules

- The service worker is registered only in production builds and on `localhost` for testing; disabled in `next dev` unless a spec tests it.
- A new deploy activates the new service worker on the next navigation (`skipWaiting` + `clientsClaim`), showing no stale UI for long.
- `notificationclick` opens the target URL with an entry marker (`?from=push&n=<notificationId>`) so analytics can attribute the session (S37).
- Push payloads contain only the text to show and the target URL — never personal data beyond what the notification displays.
- Phones need HTTPS for push and install: locally use a tunnel or dev HTTPS (S34 decides and documents the method).

## 3. Verification

S09 checks: Lighthouse PWA installability, install on Chrome desktop and Android, offline page when the network is off, no `/api` responses in the cache. S34 checks push on Chrome, Edge, Firefox, Android and installed iPhone.

Serwist's compatibility with the Next.js version and its bundler (Turbopack vs webpack build) is verified in S09; the spec records the setup that works.
