# S12 — Entitlements

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M2 — First visit ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · web |
| Branch | `spec/s12-entitlements` |
| Depends on | S10, S11 |
| Product (KB) | KB 12 §1–§5 |
| Read first | [`backend/api-access.md`](../context/backend/api-access.md) §1, §4, [`frontend/feature-access.md`](../context/frontend/feature-access.md) |

## Goal

The entitlements mechanism exists before any gated feature: features, plans, plan features and usage counters in the database; `entitlements.check / consume / assert` in the API; `GET /api/me/entitlements`; and on the web `useEntitlements`, `useFeature`, `FeatureGate` and the standard locked states. Everyone resolves to plan `free` with everything included (D-20).

## Scope

**In:**

- Tables `features`, `plans`, `plan_features`, `usage_counters` (and `subscriptions` created empty, so the resolution order is real).
- Seeds: features of KB 12 §4 (MVP ones), plan `free` with the MVP limits.
- `modules/entitlements`: `EntitlementsService` in `AppDependencies` (resolution: subscription → plan → feature limit → usage in period); error helpers `entitlement.required`, `entitlement.quota_exceeded` with `feature` and `renewsAt`.
- `GET /api/me/entitlements`.
- Web `modules/entitlements`: hook, `useFeature`, `FeatureGate`, `LockedFeatureCard`, `handleAccessError`; prefetch in the `(app)` layout; copy es/en per locked reason.

**Out (and where it goes):**

- Wiring each feature → the spec of that feature (S17, S18, S22, S29, S35) · billing, credits, products → backlog #14 · admin plans editor → S43.

## Product rules

- MVP: one plan `free` with everything (KB 12 §1); catalog and limits of KB 12 §4 (`daily_stages` unlimited, `speaking_minutes` unlimited, `placement_retake` unlimited, `advanced_stats` yes, `streak_freezes_max` 2).
- Usage periods `day` (learner local day), `month`, `lifetime` (KB 12 §3).
- The decision is always the backend's (KB 12 §5).

## Design

### API

| Method + path | Access | Rate | Does |
| --- | --- | --- | --- |
| `GET /api/me/entitlements` | session | `reads` | `[{ feature, type, enabled, limit, used, renewsAt }]` |

`EntitlementsService`: `check(userId, feature, amount?)`, `consume(userId, feature, amount, tx?)`, `assert(userId, feature)`.

### Data

`features`, `plans`, `plan_features`, `subscriptions` (empty), `usage_counters` as data-model §9. "Unlimited" = `limit_value` null.

### Web

No new route. `FeatureGate` shown in a dev-only demo inside the component test, not in the app.

## Decisions

- Day periods use the learner's local date (profile timezone) — same rule as streaks.

## Tasks

1. [ ] Tables, migration, seeds with KB 12 citations.
2. [ ] `EntitlementsService` + tests (unlimited, boolean off, quota reached with renew date, period rollover by local day, consume inside a transaction).
3. [ ] Route + route tests; api-access rows.
4. [ ] Web module: hooks, `FeatureGate`, locked card, error handler; component tests for each locked reason.
5. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — `GET /api/me/entitlements` returns every MVP feature as enabled for `free` · *verify:* route test + curl.
- [ ] AC2 — Changing a plan feature in `dev` to `enabled=false` makes `assert` throw `403 entitlement.required` with the feature · *verify:* test.
- [ ] AC3 — A quota of 1/day blocks the second `consume` with `entitlement.quota_exceeded` and a `renewsAt` at the learner's next local midnight · *verify:* test with a fixed clock and timezone.
- [ ] AC4 — `FeatureGate` renders children or the right locked state for `plan` and `quota` · *verify:* component tests.
- [ ] AC5 — An API refusal (`entitlement.*`) maps to the same locked state · *verify:* component test with a mocked `ApiError`.

## Docs to update

- [ ] `data-model.md` §9 · `api-access.md` §4–§5 · `feature-access.md` · `modules.md` · CHANGELOG.

## Open questions

## Follow-ups

## Close-out
