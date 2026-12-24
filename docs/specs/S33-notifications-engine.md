# S33 — Notifications engine

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M7 — Retention ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · ai |
| Branch | `spec/s33-notifications-engine` |
| Depends on | S26, S27, S29 |
| Product (KB) | KB 10 §1–§5; KB 13 §2 (marketing consent) |
| Read first | [`backend/jobs.md`](../context/backend/jobs.md), [`backend/integrations.md`](../context/backend/integrations.md) (Web Push, Resend), [`security.md`](../context/security.md) |

## Goal

The API decides, writes and sends the KB notifications: daily reminder, streak at risk, streak lost, comebacks, target-date countdown, celebrations and the weekly report, over Web Push (VAPID) with email fallback through Resend. Copy comes from base templates rewritten in nightly batches with the communication profile; anti-spam limits, quiet hours, vacation and per-type preferences always apply; every send is logged with opens and conversions.

## Scope

**In:**

- Tables `notification_preferences` (per type × channel, reminder time from the profile), `push_subscriptions`, `notification_templates` (type, language, variant, text, max length), `notifications` (type, channel, variant, text, scheduled/sent/opened at, converted).
- Seeds: base templates es/en for every type (KB 10 §2 examples), variants A/B where the KB example allows.
- Rules (pure, table-tested): eligibility per type (KB 10 §2 conditions), limits (1 push/day + 1 celebration, 3 non-transactional emails/week, quiet hours 21:30–07:30 unless the reminder time falls inside, nothing if practised today, nothing in vacation, after `comeback_d30` no push), channel choice (push, else email).
- Jobs: `notifications.prepare` (nightly per timezone: decides tomorrow's candidates and writes the copy in batch with `tone.chat`, base template on failure), `notifications.dispatch` (every 5 min: sends due rows that are still eligible), `notifications.weekly_report` (Monday 08:00 local), web-push delivery with VAPID and removal of expired subscriptions (404/410).
- Endpoints: push subscription register/unregister, preferences get/update, open tracking, unsubscribe link for non-transactional emails (signed token, no session).
- Conversion: a session (S37) or stage started within 2 h of a send marks it converted (computed when S37 lands; field stays null until then).
- Email templates (React Email) for the weekly report and comeback emails, with unsubscribe.

**Out (and where it goes):**

- Permission prompt, iPhone install guide and settings UI → S34 · admin template editor and metrics → S41, S44 · smart send time, bandit, WhatsApp, monthly report → backlog.

## Product rules

- Channels; push on iPhone only in the installed PWA (iOS 16.4+); transactional emails always sent and not counted (KB 10 §1).
- Types, conditions and channels (KB 10 §2); personalised copy in nightly batches, base template on AI failure, fixed rules: no guilt, no false urgency, no profanity, length limit (KB 10 §3).
- Limits and preferences (KB 10 §4); logging of every send (KB 10 §5).
- Marketing and report emails need the marketing consent (KB 13 §2).

## Design

### API

| Method + path | Access | Prerequisites | Rate | Does |
| --- | --- | --- | --- | --- |
| `POST /api/me/push-subscriptions` | session | — | `writes` | Stores a subscription (endpoint + keys) for this device |
| `DELETE /api/me/push-subscriptions` | session | owner | `writes` | Removes this device's subscription |
| `GET /api/me/notification-preferences` | session | — | `reads` | Types × channels + reminder time |
| `PUT /api/me/notification-preferences` | session | — | `writes` | Updates preferences and reminder time |
| `POST /api/notifications/:notificationId/opened` | session | owner | `writes` | Marks opened (from the push click) |
| `GET /api/email/unsubscribe` | public (signed token) | valid token | `default` | Turns off that email type; shows a confirmation page |

### Data

Tables above (data-model §8). Settings: limits, quiet hours, comeback days, countdown days, weekly report time, dispatch interval.

### Jobs · AI

`notifications.prepare`, `notifications.dispatch`, `notifications.weekly_report`. `tone.chat` with a notification prompt (length limit validated; base template fallback).

## Decisions

- Copy is written the night before and stored on the `notifications` row; dispatch re-checks eligibility (e.g. practised today) right before sending.

## Tasks

1. [ ] Tables + migration + template seeds.
2. [ ] Eligibility and limit rules + table tests (quiet hours with reminder time inside, practised today, vacation, after d30).
3. [ ] Prepare job (batch tone with fallback) and dispatch job; fixed-clock tests across timezones.
4. [ ] Web Push adapter (VAPID) + expired subscription cleanup; Resend templates + unsubscribe token.
5. [ ] Weekly report content (XP, days, skills, improved error, phrase of the week).
6. [ ] Routes + tests; manual end-to-end push on Chrome desktop and Android.
7. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — Each type is created only when its KB condition holds · *verify:* rule tests.
- [ ] AC2 — Limits, quiet hours, practised-today and vacation are enforced at dispatch · *verify:* job tests.
- [ ] AC3 — If the AI fails, the base template is sent · *verify:* fake failure test.
- [ ] AC4 — A real push arrives on Chrome desktop and Android; clicking it records the open · *verify:* manual.
- [ ] AC5 — Non-transactional emails carry a working unsubscribe link · *verify:* test + manual (console email).
- [ ] AC6 — Expired subscriptions are removed after a 410 · *verify:* adapter test.

## Docs to update

- [ ] `data-model.md` §8 · `api-access.md` · `jobs.md` · `backend/integrations.md` · CHANGELOG.

## Open questions

## Follow-ups

## Close-out
