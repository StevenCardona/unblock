# S37 — App sessions and product analytics

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M7 — Retention ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · web |
| Branch | `spec/s37-app-sessions-analytics` |
| Depends on | S33 |
| Product (KB) | KB 10 §5–§6; KB 11 §3 (metric definitions), §4 (PostHog rules) |
| Read first | [`frontend/README.md`](../context/frontend/README.md) (PostHog env), [`security.md`](../context/security.md) (what never goes to analytics) |

## Goal

The app measures real connection time and the critical product events: app sessions with a heartbeat that only counts active, visible time; critical events stored in our own table for the admin metrics; and PostHog for product analytics with masking, so no email, name, free text, transcript or audio key ever leaves the app.

## Scope

**In:**

- Tables `app_sessions` (start, end, active seconds, device, installed PWA, entry screen, from notification id), `analytics_events` (critical events only: name, user, time, properties without personal data).
- API: start session, heartbeat (+30 s active if visible and interaction in the last 60 s — decided on the client, capped on the server), end session; sessions close after 30 min without heartbeat (job `app_sessions.close_idle`).
- Critical events recorded server-side by the use cases that own them: `signup_completed`, `onboarding_completed`, `placement_started`, `placement_completed`, `stage_started`, `stage_completed`, `exercise_completed`, `review_completed`, `item_saved`, `concept_viewed`, `streak_lost`, `streak_repaired`, `notification_opened`, `pwa_installed` (client-reported), `store_purchase`.
- Notification conversion: session or stage started within 2 h of a send marks it converted (S33 field).
- Web: `useAppSession` (visibility, interaction, heartbeat every 30 s), PostHog client with `person_profiles: 'identified_only'`, autocapture off, input masking, distinct id = internal user id; session recording with every text input masked and turned off on writing-exercise and profile screens (KB 11 §4); consent-aware initialisation if a cookie banner is required (see open question).

**Out (and where it goes):**

- Dashboard → S44.

## Product rules

- App session definition, heartbeat rule, stored fields (KB 10 §6).
- Event list; PostHog + own table for critical events (KB 10 §6).
- PostHog: mask all text fields and personal data; no recording on writing exercises or the profile (KB 11 §4).
- Never send to analytics: emails, names, birth dates, free texts, transcripts or audio keys (AGENTS.md §7, `security.md`).

## Design

### API

| Method + path | Access | Prerequisites | Rate | Does |
| --- | --- | --- | --- | --- |
| `POST /api/me/app-sessions` | session | — | `writes` | Starts a session (device, installed, entry screen, notification id) |
| `POST /api/me/app-sessions/:sessionId/heartbeat` | session | owner; open | `heartbeat` (new policy) | Adds ≤ 30 s active time (server caps by elapsed time) |
| `POST /api/me/app-sessions/:sessionId/end` | session | owner | `writes` | Ends the session |
| `POST /api/me/events` | session | allowed client event (`pwa_installed`) | `writes` | Records a client-only critical event |

### Data

Tables above (data-model §8). Settings: heartbeat seconds, idle timeout, conversion window 2 h.

### Jobs · AI

`app_sessions.close_idle` (every 10 min).

## Decisions

- New rate-limit policy `heartbeat` (≈ 3/min per user) added to `security.md`.

## Tasks

1. [ ] Tables + migration; `heartbeat` policy.
2. [ ] Session use cases + server cap rule + idle job; tests.
3. [ ] Critical events in the owning use cases (one helper in the analytics module, called inside the transaction).
4. [ ] Conversion marking for notifications.
5. [ ] Web session hook + PostHog set-up with masking; check network payloads for personal data.
6. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — A visible, used tab adds 30 s per heartbeat; a hidden or idle tab adds nothing · *verify:* manual + hook test.
- [ ] AC2 — The server never adds more active time than elapsed time · *verify:* rule test.
- [ ] AC3 — Each critical event is stored once per occurrence · *verify:* tests.
- [ ] AC4 — PostHog payloads contain no email, name, free text, transcript or audio key · *verify:* network capture reviewed in the close-out.
- [ ] AC5 — A session opened from a push within 2 h marks the notification converted · *verify:* test.

## Docs to update

- [ ] `data-model.md` §8 · `api-access.md` · `security.md` · `jobs.md` · CHANGELOG.

## Open questions

- Does PostHog with cookies require a consent banner for our users (Colombia + others)? `[por confirmar con abogado]` — proposal: PostHog with `persistence: 'memory'` until decided.

## Follow-ups

## Close-out
