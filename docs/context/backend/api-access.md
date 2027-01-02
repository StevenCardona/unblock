# Backend — API access requirements

Who may call each endpoint group, after which prerequisites, under which plan feature and with which rate policy. This is the API's permission map: every spec that adds an endpoint group fills its row here **before** coding it. The frontend mirror (what the UI shows) is [`../frontend/feature-access.md`](../frontend/feature-access.md).

---

## 1. Four gates, checked in this order

| # | Gate | Answers | Where it is checked | Failure |
| --- | --- | --- | --- | --- |
| 1 | **Access level** | Is the caller allowed to reach this route at all? | `defineRoute` `access` ([`http.md`](http.md) §3) | `401 auth.unauthenticated` · `403 auth.forbidden` · `403 account.blocked` |
| 2 | **Ownership** | Does the resource belong to the caller? | Repository query filtered by `userId` | `404 <resource>.not_found` (never 403) |
| 3 | **Prerequisite** | Is the learner at the point of the journey where this makes sense? (onboarding done, placement done, stage unlocked…) | Use case | `409 <context>.<prerequisite>_required` (e.g. `placement.required`) |
| 4 | **Entitlement** | Does the learner's plan include this feature, with quota left? (KB 12) | Use case through `entitlements.assert / check / consume` | `403 entitlement.required` · `403 entitlement.quota_exceeded` (with `feature` and `renewsAt`) |

Technical AI limits (KB 14 §6) are a fifth, separate check inside the AI Gateway: `429 ai.limit_reached`. They always apply, whatever the plan.

## 2. Access levels

| Level | Declared as | Who | Notes |
| --- | --- | --- | --- |
| `public` | `access.public()` | Anyone | Only: `/health`, `/api/auth/*` (Better Auth), public legal documents. Adding a public route needs a line in the spec and a row here |
| `session` | `access.session()` | Signed-in learner with an active account | Blocked or deletion-pending accounts → `403 account.blocked` |
| `admin` | `access.admin(['super_admin', 'support'])` | Admin role in the list **and** a TOTP-verified session (KB 11 §1) | Every admin mutation writes `audit_log` in the same transaction |

## 3. Prerequisites (learner journey)

| Prerequisite | True when | Code when missing | Applies to |
| --- | --- | --- | --- |
| `onboarding_completed` | Every required onboarding question answered (KB 03) | `onboarding.required` | Placement, everything after onboarding |
| `placement_completed` | A finished placement test with levels per skill (KB 04 §3) | `placement.required` | Stage sessions, daily plan, review, level-dependent study (explore mode is allowed without it, D-08) |
| `stage_unlocked` | The stage is unlocked by progression rules (KB 06) | `stage.locked` | Starting a stage session |
| `email_verified` | Email confirmed (Better Auth) | Handled by Better Auth flows | Every session route (unverified accounts cannot get a session) |

Prerequisites are **never** redirects in the API: it answers with the code; the web decides what to show (D-08).

## 4. Entitlement features (KB 12 §4)

All are included in plan `free` in the MVP, but the check runs from day 1 (D-20).

- `consume(userId, feature, amount, tx)` counts a use, whole or not at all, and is safe when two requests arrive together. Call it inside the transaction of the action it pays for; do not `check` first.
- `assert(userId, feature)` is for what is not counted, such as `advanced_stats`. `check(userId, feature, amount)` answers without throwing.
- A feature without a period is a maximum to hold: `check(userId, 'streak_freezes_max', held + 1)`.
- Days and months follow the learner's timezone. Unlimited uses are counted too, so a future limit can be chosen with real numbers.

| Feature | Kind | Checked by | Spec |
| --- | --- | --- | --- |
| `daily_stages` | quota/day | Start stage session (`consume` 1) | S22 |
| `speaking_minutes` | quota/day | Grading a spoken attempt (`consume` audio minutes) | S17 |
| `placement_retake` | quota/month | Starting a placement retake (`consume` 1) | S18 |
| `advanced_stats` | boolean | Detailed stats in `GET /api/me/stats` | S35 |
| `streak_freezes_max` | quota | Buying or holding a streak freeze | S29 |
| `level_exam`, `practice_on_demand`, `roleplay_voice`, `ai_avatar` | Phase 2 | — | Backlog |

## 5. Endpoint groups

Planned groups; exact paths and schemas live in `packages/contracts` and OpenAPI once built. Rate policies: [`../security.md`](../security.md) §2.

| Group (prefix) | Module | Access | Prerequisites | Entitlement | Rate policy | Spec |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /health` | app | public | — | — | none | S02 |
| `/api/auth/*` (only the endpoints of `auth.routes.ts`) | auth | public (Better Auth) | — | — | `auth` · `/two-factor/*`, `/sign-out`: `writes` · `/get-session`: `reads` | S10, S48 (Google) |
| `GET /api/legal-documents/:kind/current` | privacy | public | — | — | `reads` | S10 |
| `GET /api/me` · `PATCH /api/me/profile` | profile | session | — | — | `reads` / `writes` | S10, S35 |
| `GET /api/me/entitlements` | entitlements | session | — | — | `reads` | S12 |
| `/api/onboarding/*` | onboarding | session | writes refused once completed (`onboarding.completed`); ending needs every step (`onboarding.incomplete`) | — | `reads` / `writes` | S13 |
| `/api/me/avatar` | profile | session | — | — | `reads` / `writes` | S14 |
| `GET /api/map` · `GET /api/worlds/:worldKey` | curriculum | session | onboarding completed, else 403 `onboarding.required` (explore mode returns locks) | — | `reads` | S15 |
| `/api/placement/*` | assessment | session | `onboarding_completed` | `placement_retake` on retake | `writes` | S18 |
| `/api/attempts/*` · `/api/media/uploads` | exercises, media | session | attempt belongs to an open session | `speaking_minutes` when grading speech | `writes` · `uploads` · `ai` | S16, S17 |
| `/api/stages/:stageId/sessions` · `/api/stage-sessions/*` | progress | session | `placement_completed`, `stage_unlocked` | `daily_stages` | `writes` | S22 |
| `GET /api/me/plan/today` | plan | session | `placement_completed` | — | `reads` | S24 |
| `/api/review-sessions/*` | plan | session | `placement_completed` | — | `writes` | S25 |
| `GET /api/me/gamification` · quests · achievements | gamification | session | — | — | `reads` | S27, S28 |
| `/api/store/*` | gamification | session | — | `streak_freezes_max` for freezes | `writes` | S29 |
| `/api/study/*` · `/api/saved-items/*` | study | session | per feature (S30–S32) | — | `reads` / `writes` | S30–S32 |
| `/api/me/notification-preferences` · `/api/me/push-subscriptions` | notifications | session | — | — | `writes` | S33 |
| `/api/me/security/*` (on top of Better Auth) | auth | session | — | — | `auth` | S35 |
| `GET /api/me/stats` | progress | session | `placement_completed` | `advanced_stats` | `reads` | S35 |
| `/api/me/privacy/*` (consents, memories, export, deletion) | privacy, profile | session | — | — | `writes` | S36 |
| `POST /api/app-sessions/*` · `POST /api/events` | analytics | session | — | — | `writes` | S37 |
| `/api/admin/auth/*` (Better Auth of the panel, listed in `auth.admin-routes.ts`) | auth | public, each step checks the one before | — | — | `auth` / `writes` | S38 |
| `GET /api/admin/me` | auth | admin, any role | — | — | `admin` | S38 |
| `/api/admin/admins/*` | auth | admin `super_admin` | — | — | `admin` | S38 |
| `/api/admin/users/*` | admin | admin `super_admin`, `support` | — | — | `admin` | S39 |
| `/api/admin/curriculum/*` · `/api/admin/content/*` | curriculum, exercises, study… | admin `super_admin`, `content_editor` | — | — | `admin` | S40, S41 |
| `/api/admin/ai/*` | ai | admin `super_admin` (review queue: + `content_editor`) | — | — | `admin` | S42 |
| `/api/admin/settings/*` · `/api/admin/plans/*` | admin, entitlements | admin `super_admin` | — | — | `admin` | S43 |
| `/api/admin/dashboard/*` | admin | admin `super_admin`, `analyst` | — | — | `admin` | S44 |
| `/api/admin/audit-log` | admin | admin `super_admin` | — | — | `admin` | S38 |

## 6. Rules

- Every row here has route tests for each gate it uses ([`../engineering/testing.md`](../engineering/testing.md) §3).
- Personal data in admin responses is masked by the API for roles that must not see it (KB 11 §1); the admin UI never unmasks.
- A new gate kind (beyond these four) is a decision row, not a local `if`.
