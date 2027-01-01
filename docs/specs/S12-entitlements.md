# S12 — Entitlements

| Field | Value |
| --- | --- |
| Status | Done |
| Milestone | M2 — First visit ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts |
| Branch | `spec/s12-entitlements` |
| Depends on | S10, S11 |
| Product (KB) | KB 12 §1–§5 |
| Read first | [`backend/api-access.md`](../context/backend/api-access.md) §1, §4, [`frontend/feature-access.md`](../context/frontend/feature-access.md) |

## Goal

The entitlements mechanism exists before any gated feature: features, plans, plan features and usage counters in the database; `entitlements.check / consume / assert` in the API; and `GET /api/me/entitlements`. Everyone resolves to plan `free` with everything included (D-20).

## Scope

**In:**

- Tables `features`, `plans`, `plan_features`, `usage_counters`.
- Seeds: features of KB 12 §4 (MVP ones), plan `free` with the MVP limits.
- `modules/entitlements`: `EntitlementsService` in `AppDependencies` (plan → feature limit → usage in the period); error helpers for `entitlement.required` and `entitlement.quota_exceeded`, with `feature` and `renewsAt`.
- `GET /api/me/entitlements`.

**Out (and where it goes):**

- Web hooks, `FeatureGate` and locked states → S20, the first screen that shows a plan limit.
- Wiring each feature → the spec of that feature (S17, S18, S22, S29, S35) · `subscriptions`, billing, credits, products → backlog #14 · admin plans editor → S43.

## Product rules

- MVP: one plan `free` with everything (KB 12 §1); catalog and limits of KB 12 §4 (`daily_stages` unlimited, `speaking_minutes` unlimited, `placement_retake` unlimited, `advanced_stats` yes, `streak_freezes_max` 2).
- Usage periods `day` (learner local day), `month`, `lifetime` (KB 12 §3).
- The decision is always the backend's (KB 12 §5).

## Design

### API

| Method + path | Access | Rate | Does |
| --- | --- | --- | --- |
| `GET /api/me/entitlements` | session | `reads` | `[{ feature, type, enabled, limit, used, renewsAt }]` |

`EntitlementsService`: `list(userId)`, `check(userId, feature, amount?)`, `assert(userId, feature)`, `consume(userId, feature, amount, tx?)`. How to use each one: [`api-access.md`](../context/backend/api-access.md) §4.

### Data

`features`, `plans`, `plan_features`, `usage_counters` as [data-model](../context/data-model.md) §9.

## Decisions

- Day periods use the learner's local date (profile timezone) — same rule as streaks.
- Web pieces in S20, `subscriptions` with billing, and `streak_freezes_max` as a maximum to hold: approved by the user on 2027-01-01 (D-86).

## Tasks

1. [x] Tables, migration, seeds with KB 12 citations.
2. [x] `EntitlementsService` + tests (unlimited, boolean off, quota reached with renew date, period rollover by local day, consume inside a transaction).
3. [x] Route + route tests; api-access rows.
4. [x] Close-out.

## Acceptance criteria

- [x] AC1 — `GET /api/me/entitlements` returns every MVP feature as enabled for `free` · *verify:* route test + real API.
- [x] AC2 — A plan feature with `enabled=false` makes `assert` throw `403 entitlement.required` with the feature · *verify:* test.
- [x] AC3 — A quota of 1/day blocks the second `consume` with `entitlement.quota_exceeded` and a `renewsAt` at the learner's next local midnight · *verify:* test with a fixed clock and timezone.
- [x] AC4 — Uses at the same time never go over the limit · *verify:* concurrent uses on a real Postgres.

## Docs to update

- [x] `data-model.md` §9 · `api-access.md` §4 · `feature-access.md` · `modules.md` · CHANGELOG.

## Open questions

None.

## Follow-ups

- S17: `usage_counters` keeps whole numbers; decide how spoken answers shorter than a minute add up.

## Close-out

Closed on 2027-01-01. Migration `0003` and the seeds are applied to the Neon `dev` branch.

| AC | Evidence (2027-01-01) |
| --- | --- |
| AC1 | `entitlements.routes.test.ts`; real API: 401 without a session, and the five features enabled for a new account in Bogota, renewing at 05:00 UTC |
| AC2 | `entitlements.service.test.ts`: `assert` and `consume` refuse the feature |
| AC3 | `entitlements.service.test.ts`: refused until the next midnight in Bogota, accepted from it; `find-usage-period.test.ts` covers months and a clock change at midnight |
| AC4 | Neon `dev`: 20 uses at once with room for 5, over several connections: 5 accepted, 5 stored |

**Deviations:** the route calls the service without a use case in between, which would only forward the call. `plans` has its key as primary key and no status, because nothing reads one.

**Simplicity check:** no new package. `Temporal`, built into Node 26, does the calendar arithmetic.
