# S09 — PWA shell

| Field | Value |
| --- | --- |
| Status | Draft |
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
- Serwist service worker `app/sw.ts`: static precache, offline fallback, `push` and `notificationclick` handlers (no subscription yet).
- `/offline` page (product layout, `noindex`).
- `InstallPrompt` component and its trigger rule; iPhone "Añadir a pantalla de inicio" guide component.

**Out (and where it goes):**

- Push subscription and permission flow → S34 · app-session counting on the server → S37.

## Product rules

- Installable on Chrome/Edge desktop, Android, and iPhone via "Añadir a pantalla de inicio"; suggestion after the second session with iPhone-specific instructions (KB 16 §1).
- No offline mode: only static assets cached; friendly "Sin conexión" screen (KB 16 §1).

## Design

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/offline` | Metadata (`noindex`) | `OfflineScreen` | `/offline` |

Trigger rule for the install suggestion: a small local counter of sessions (UX only, not sensitive) until S37 provides server sessions; dismissal remembered.

## Decisions

- Local session counter for the install suggestion (localStorage, UX only) until S37; recorded here.
- Serwist setup that works with the Next.js bundler of the day (Turbopack vs webpack for the SW build).

## Tasks

1. [ ] Check Serwist's current Next.js integration and bundler requirements; note with date.
2. [ ] Manifest + icons + theme colours.
3. [ ] Service worker: precache static, never `/api/*` or product HTML, offline fallback, push/notificationclick handlers (with entry marker).
4. [ ] Offline page with copy in es/en.
5. [ ] Install prompt (`beforeinstallprompt`), iPhone guide, second-session rule, dismissal.
6. [ ] Verify on Chrome desktop, Android device and iPhone Safari (manual install).
7. [ ] Close-out with Lighthouse PWA/installability evidence.

## Acceptance criteria

- [ ] AC1 — Chrome shows the app as installable; installed app opens `/map` standalone · *verify:* screenshot.
- [ ] AC2 — Network off → product navigation shows `/offline` · *verify:* DevTools offline.
- [ ] AC3 — Cache storage contains no `/api` responses after using the app · *verify:* DevTools Application tab.
- [ ] AC4 — Install suggestion appears on the second session, not the first, and not again after dismissal · *verify:* manual test.
- [ ] AC5 — iPhone shows the guide instead of a native prompt · *verify:* device or simulator screenshot.
- [ ] AC6 — A new deploy activates the new service worker on next navigation · *verify:* manual test with two builds.

## Docs to update

- [ ] `frontend/pwa.md` (setup that works) · `seo-registry.md` (`/offline`) · CHANGELOG.

## Open questions

## Follow-ups

## Close-out
