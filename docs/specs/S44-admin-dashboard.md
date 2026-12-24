# S44 — Admin dashboard

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M8 — Admin ([roadmap](../context/project/roadmap.md)) |
| Areas | admin · api |
| Branch | `spec/s44-admin-dashboard` |
| Depends on | S37, S42, S39 |
| Product (KB) | KB 11 §2.1, §3 |
| Read first | [`frontend/admin.md`](../context/frontend/admin.md) (charts), [`backend/data.md`](../context/backend/data.md) (query performance) |

## Goal

The team sees the health of the product in one dashboard with a period selector (1, 7, 15, 30, 90 days or a range): users, activation funnel, retention cohorts, levels, map drop-off, exercises, errors, engagement, study, notifications, AI and gamification — every number computed from our database with the exact definitions of KB 11 §3, aggregated, without personal data.

## Scope

**In:**

- Metric queries in a `metrics` module (read-only repositories over the existing tables), one use case per dashboard block, each returning aggregates for the period.
- Definitions exactly as KB 11 §3 (active user = ≥ 1 exercise or review card; Dn retention; stage abandonment within 24 h; active time from heartbeats; goal completion; notification conversion; AI cost per active user).
- Performance: indexes for the metric queries; a nightly job `metrics.daily_snapshot` stores per-day aggregates for periods > 30 days if live queries exceed the budget (decided during the spec with measured timings).
- Admin web `dashboard`: period selector in the URL, one card/chart per block (shadcn charts), loading per block, empty states.
- Access: `analyst` and `super_admin` (aggregates only); other roles 403.

**Out (and where it goes):**

- Exports, alerts and custom reports → backlog.

## Product rules

- Blocks and contents (KB 11 §2.1); metric definitions (KB 11 §3); business metrics from our DB, PostHog for detailed behaviour (KB 11 §4).

## Design

### API

| Method + path | Access | Rate | Does |
| --- | --- | --- | --- |
| `GET /api/admin/metrics/:block?from&to` | admin `analyst`, `super_admin` | `admin` | Aggregates for `block` ∈ users, funnel, retention, levels, map, exercises, errors, engagement, study, notifications, ai, gamification |

### Web (admin)

`/dashboard` (roles `analyst`, `super_admin`); the panel home redirects there for those roles.

## Decisions

- Live SQL first; snapshots only if measured timings exceed 2 s per block on seeded volume (recorded in the close-out).

## Tasks

1. [ ] Seed script with realistic volume for local measurement (dev branch only).
2. [ ] Metric use cases per block with definition tests on small fixtures (each KB 11 §3 definition).
3. [ ] Indexes; measure; snapshots job only if needed.
4. [ ] Dashboard screen with charts and period selector.
5. [ ] Close-out with timings.

## Acceptance criteria

- [ ] AC1 — Every KB 11 §3 definition has a fixture test with the expected number · *verify:* tests.
- [ ] AC2 — All 12 blocks render for each period option · *verify:* manual.
- [ ] AC3 — No block returns personal data · *verify:* response review + test.
- [ ] AC4 — Each block responds in ≤ 2 s on the seeded volume · *verify:* timings in close-out.

## Docs to update

- [ ] `api-access.md` · `backend/data.md` (indexes, snapshots if any) · CHANGELOG.

## Open questions

- Seeded volume for measurement (proposal: 5,000 learners, 90 days of activity).

## Follow-ups

## Close-out
