# S09 — PWA shell

| Field | Value |
| --- | --- |
| Status | Done |
| Milestone | M1 — Look and shell ([roadmap](../context/project/roadmap.md)) |
| Areas | web |
| Branch | `spec/s09-pwa-shell` |
| Depends on | S08 |
| Product (KB) | KB 16 §1 (PWA, install suggestion, offline), KB 16 §4 #21 |
| Read first | [`frontend/pwa.md`](../context/frontend/pwa.md) |

## Goal

The web is installable on desktop and Android, shows a friendly offline page, never caches API data, and suggests installing after the second session (with iPhone instructions). Push handlers exist in the service worker, ready for S34.

## Scope

**In:**

- `app/manifest.ts` with S06 icons and tokens; `start_url: /map`.
- Service worker `public/sw.js`, written by us (D-80): offline fallback, `push` and `notificationclick` handlers (no subscription yet).
- `/offline` page (product layout, `noindex`).
- `InstallPrompt` component and its trigger rule; iPhone "Añadir a pantalla de inicio" guide component.

**Out (and where it goes):**

- Push subscription and permission flow, and the check on real phones (they need HTTPS) → S34 · app-session counting on the server → S37.

## Product rules

- Installable on Chrome/Edge desktop, Android, and iPhone via "Añadir a pantalla de inicio"; suggestion after the second session with iPhone-specific instructions (KB 16 §1).
- No offline mode: only static assets cached; friendly "Sin conexión" screen (KB 16 §1).

## Design

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/offline` | Metadata (`noindex`) | `OfflineState` | `/offline` |

Trigger rule for the install suggestion: a small local counter of sessions (UX only, not sensitive) until S37 provides server sessions; dismissal remembered.

## Decisions

- Local session counter for the install suggestion (localStorage, UX only) until S37; recorded here.
- Own service worker instead of Serwist (D-80).

## Tasks

1. [x] Check Serwist's current Next.js integration and bundler requirements; note with date (2026-12-31, `@serwist/turbopack` 9.6.0: D-80).
2. [x] Manifest + icons + theme colours.
3. [x] Service worker: keep only the offline screen, never `/api/*` or product HTML, offline fallback, push/notificationclick handlers (with entry marker).
4. [x] Offline page with copy in es/en.
5. [x] Install prompt (`beforeinstallprompt`), iPhone guide, second-session rule, dismissal.
6. [x] Verify on Chrome desktop and with a simulated iPhone.
7. [x] Close-out with the evidence of Chrome's installability check.

## Acceptance criteria

- [x] AC1 — Chrome shows the app as installable; installed app opens `/map` standalone · *verify:* screenshot.
- [x] AC2 — Network off → product navigation shows `/offline` · *verify:* DevTools offline.
- [x] AC3 — Cache storage contains no `/api` responses after using the app · *verify:* DevTools Application tab.
- [x] AC4 — Install suggestion appears on the second session, not the first, and not again after dismissal · *verify:* manual test.
- [x] AC5 — iPhone shows the guide instead of a native prompt · *verify:* Chrome simulating an iPhone.
- [x] AC6 — A new deploy activates the new service worker on next navigation · *verify:* manual test with two builds.

## Docs to update

- [x] `frontend/pwa.md` (setup that works) · `seo-registry.md` (`/offline`) · CHANGELOG.

## Open questions

Resolved 2026-12-31 with the user: own service worker, real phones in S34, and Chrome's installability check in place of the Lighthouse PWA category, which no longer exists.

## Follow-ups

- S34: installation on a real Android phone and iPhone ([`pending.md`](../context/project/pending.md)).
- S15: until the map exists, a production build opens the installed app on "Esta página no existe".

## Close-out

Closed on 2026-12-31. Checked on a production build in headless Chrome with a new profile.

| AC | Evidence (2026-12-31) |
| --- | --- |
| AC1 | Chrome reports no manifest or installability errors; the app was installed, opened `/map` with `display-mode: standalone` and was uninstalled |
| AC2 | With the server stopped, `/map` and `/` show "Sin conexión" with its styles, font and drawing, at the same address; when the connection returns the page loads |
| AC3 | After opening pages and calling `/api/v1/nothing`, the only cache holds `/offline` and its 17 static files |
| AC4 | Not in the first session (two pages opened), yes in the second, not in the third after "Ahora no" |
| AC5 | With an iPhone user agent at 390 px: the three steps and no install button |
| AC6 | With a changed `sw.js` and the server restarted, the next navigation leaves the new version active and in control, with none waiting |

**Deviations:**

- AC4 and AC5 were checked on a temporary page inside the app frame, since `/map` does not open in production until S15.
- Headless Chrome does not keep notifications, so push and its click are covered by `serviceWorker.test.ts`, which runs the real file; S34 checks them on devices.
- The third step of the iPhone guide does not mention turning on notifications, as the wireframe does: S34 adds them.

**Simplicity check:** no package was added. The service worker is one file of about 100 lines.
