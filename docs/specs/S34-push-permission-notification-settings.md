# S34 — Push permission and notification settings

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M7 — Retention ([roadmap](../context/project/roadmap.md)) |
| Areas | web · db (seed) |
| Branch | `spec/s34-push-permission-notification-settings` |
| Depends on | S33, S09 (service worker) |
| Product (KB) | KB 03 §3 q16; KB 10 §1, §4; KB 16 §4 #18 |
| Read first | [`frontend/pwa.md`](../context/frontend/pwa.md), [`frontend/feature-access.md`](../context/frontend/feature-access.md) |

## Goal

The learner turns notifications on from the onboarding (question 16) or the settings with a clear explanation before the browser prompt, gets a step-by-step guide to install the PWA on iPhone/iPad (needed for push there), receives and opens pushes through the service worker, and controls every type per channel and the reminder time.

## Scope

**In:**

- Onboarding question 16, added to the seeds with its type `permission` (S13 did not seed it): explanation card → browser permission → subscribe (S33 endpoint); "Ahora no" allowed.
- `modules/notifications`: `usePushSubscription` (permission state, subscribe/unsubscribe, VAPID public key from env), `IosInstallGuide` (detects iOS Safari not installed), `NotificationSettingsSection` (types × push/email toggles, reminder time).
- Service worker: `push` event shows the notification (title, body, icon, deep link), `notificationclick` focuses/opens the app at the link and calls the open endpoint.
- Settings: temporary `/profile/settings` page with the notifications section (S35 adds the other sections around it).
- In-app banner when permission is denied, with how to re-enable per browser.

**Out (and where it goes):**

- Full settings page → S35 · email unsubscribe page is served by the API (S33).

## Product rules

- Push on iPhone/iPad only when installed (iOS 16.4+); the app explains and helps to install (KB 10 §1).
- The learner controls each type for push and email separately and changes the time (KB 10 §4).
- Onboarding question 16 (KB 03 §3).

## Design

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/profile/settings` | Metadata (`noindex`), prefetch preferences | `SettingsScreen` (notifications section) | `/profile/settings` |

Endpoints: S33 subscriptions and preferences. Env: `NEXT_PUBLIC_VAPID_PUBLIC_KEY`.

## Decisions

## Tasks

1. [ ] Push subscription hook + service worker handlers.
2. [ ] Onboarding step 16 + "Ahora no".
3. [ ] iOS install guide in the push flow (`IosInstallGuide` and `isIosBrowser` exist since S09).
4. [ ] Settings notifications section + denied banner.
5. [ ] Real-device check, including the installation left from S09: Chrome Android, Chrome desktop, iPhone installed PWA (iOS ≥ 16.4).
6. [ ] SEO row, feature-access row; close-out.

## Acceptance criteria

- [ ] AC1 — Accepting in onboarding stores a subscription and a test push arrives · *verify:* manual.
- [ ] AC2 — On iPhone Safari (not installed) the guide appears; after installing, push works · *verify:* manual on device.
- [ ] AC3 — Clicking a push opens the right screen and records the open · *verify:* manual.
- [ ] AC4 — Turning a type off stops that type on that channel · *verify:* manual + S33 rule test.
- [ ] AC5 — Changing the reminder time is reflected in the next day's reminder · *verify:* API check.

## Docs to update

- [ ] `frontend/pwa.md` (push handlers) · `seo-registry.md` · CHANGELOG.

## Open questions

## Follow-ups

## Close-out
