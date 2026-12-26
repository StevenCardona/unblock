# S42 — Admin AI console

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M8 — Admin ([roadmap](../context/project/roadmap.md)) |
| Areas | admin · api · db · ai |
| Branch | `spec/s42-admin-ai-console` |
| Depends on | S38, S04, S17 |
| Product (KB) | KB 11 §2.4; KB 14 §1–§6 |
| Read first | [`ai/gateway.md`](../context/ai/gateway.md), [`ai/prompts.md`](../context/ai/prompts.md), [`ai/evaluation.md`](../context/ai/evaluation.md) |

## Goal

The team controls the AI from the panel: which provider and model serves each capability with its fallback, prompt versions with comparison and activation, golden-set runs against a candidate route with MAE results, a review queue for 👎-rated and failed outputs that can retire an exercise from the pool, and cost and usage from `ai_calls`.

## Scope

**In:**

- API admin routes: AI routes (list, update provider/model/params/fallback, enable/disable — `super_admin`), prompts (list versions, create version, diff two versions, activate — `super_admin`; `content_editor` read + create draft), golden sets (list cases per capability, add/edit case with expected human score, start a run against a route — job `ai.evaluate`, see results), review queue (👎 ratings and validation failures, mark reviewed, retire exercise from the pool — `content_editor`), usage (cost/latency/errors/fallbacks by day, capability, provider, per active user — `super_admin`, `analyst`).
- Route changes take effect without a deploy (settings cache invalidation in the gateway).
- Activation guard: a new prompt version or route for a graded capability can be activated only with a golden-set run that passed the thresholds (MAE ≤ 8 and ≤ 2 points worse than current), or with an explicit `super_admin` override recorded with a reason.
- Admin web `ai` module: routes, prompts (with side-by-side diff), golden sets and runs, review queue, usage charts.

**Out (and where it goes):**

- Dashboard AI block → S44 (reads the same usage query).

## Product rules

- Routes, prompts, costs, golden sets, review queue (KB 11 §2.4).
- Golden-set thresholds and process (KB 14 §5; `ai/evaluation.md`).
- Each attempt keeps the prompt version used (KB 14 §3.1).

## Design

### API

| Method + path | Access | Rate | Does |
| --- | --- | --- | --- |
| `GET/PATCH /api/admin/ai/routes[/:capability]` | admin `super_admin` | `admin` | Read/update routes (audited) |
| `GET/POST /api/admin/ai/prompts[/:promptKey/versions]` | `super_admin`, `content_editor` (no activate) | `admin` | Versions, new version |
| `GET /api/admin/ai/prompts/:promptKey/diff?from&to` | same | `admin` | Text diff |
| `POST /api/admin/ai/prompts/:promptKey/versions/:versionId/activate` | `super_admin` | `admin` | Activates (guard above, audited) |
| `GET/POST/PATCH /api/admin/ai/golden-cases` | `super_admin`, `content_editor` | `admin` | Golden cases |
| `POST /api/admin/ai/evaluation-runs` · `GET …/:runId` | `super_admin`, `content_editor` | `ai` | Starts a run (job), results |
| `GET /api/admin/ai/review-queue` · `POST …/:itemId/resolve` | `content_editor`, `super_admin` | `admin` | Queue; resolve or retire exercise |
| `GET /api/admin/ai/usage` | `super_admin`, `analyst` | `admin` | Aggregates from `ai_calls` |

### Data

`golden_cases`, `ai_evaluations` (run + per-case results) (data-model §10); `exercises.retired_at`; `reviewed_at` on `exercise_ratings` and `ai_calls` — the review queue is a query over 👎 ratings and validation failures, not a new table.

### Jobs · AI

`ai.evaluate` (runs the golden set; same code as the `ai:evaluate` CLI from S04).

## Decisions

## Tasks

1. [ ] Tables + migration; golden sets from S04/S17 files imported as cases; approval thresholds as settings (KB 14 §5); the `ai:evaluate` CLI also writes `ai_evaluations`.
2. [ ] Route/prompt use cases with audit and the activation guard + tests.
3. [ ] Evaluation job sharing the CLI code + tests with the fake adapter.
4. [ ] Review queue query (👎 ratings + validation failures) + resolve + retire exercise (pool excludes it).
5. [ ] Usage aggregates.
6. [ ] Admin screens incl. diff and charts.
7. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — Changing a capability's route in the panel changes the provider used on the next call · *verify:* test + manual.
- [ ] AC2 — A prompt version cannot be activated without a passing run unless a super admin overrides with a reason · *verify:* tests.
- [ ] AC3 — A golden-set run shows MAE per case and overall · *verify:* manual with real providers.
- [ ] AC4 — Retiring an exercise removes it from the pool · *verify:* test.
- [ ] AC5 — Usage numbers match a direct query on `ai_calls` · *verify:* test.

## Docs to update

- [ ] `data-model.md` §4, §10 · `api-access.md` · `ai/evaluation.md` · `ai/prompts.md` · CHANGELOG.

## Open questions

## Follow-ups

## Close-out
