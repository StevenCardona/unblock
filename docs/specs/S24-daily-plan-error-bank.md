# S24 — Daily plan and error bank

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M4 — The path ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · web |
| Branch | `spec/s24-daily-plan-error-bank` |
| Depends on | S22, S23 |
| Product (KB) | KB 07 §1–§3; KB 04 §3.5 (initial error bank), §5 (forgetting); KB 16 §4 #9 (Home card) |
| Read first | [`backend/jobs.md`](../context/backend/jobs.md), [`backend/architecture.md`](../context/backend/architecture.md) §5 (rules), [`ai/grading.md`](../context/ai/grading.md) §4 |

## Goal

Every learner has a "Plan de hoy" ready when they open the app: built at 02:00 local time by the rules engine from their weakest skills, due reviews, current world, errors to practise and daily minutes, or on demand if missing. Every AI correction feeds a per-category error bank with states that move to `improving` and `mastered`. The Home shows the plan card and progress through it.

## Scope

**In:**

- Tables `daily_plans` (items as `jsonb` validated by a contract schema; done items; goal fields used by S27) and `error_bank`.
- Rules (pure, table-tested): plan composition by daily minutes (5/10/20/30); skill split 40/25/35 with ~10% previous-sublevel review and no skill at 0 from 10 minutes; at least 1 bank error per stage; no type more than 2 in a row; target date < 21 days → related world first; error-bank state transitions (`improving` after 3 correct uses since the last error; `mastered` after 30 days without errors with ≥ 5 opportunities).
- Use cases: build plan for a learner and date (idempotent), get today's plan (builds on demand), record plan progress (stage and review completions), upsert error bank from `attempt_errors` (reaction to graded attempts), initial error bank load from placement attempts (reaction to "placement confirmed").
- Job `plans.nightly` (scheduled hourly, builds for learners whose local time is 02:00), job `error_bank.decay` (daily, recomputes 14-day counts and `mastered`).
- The stage composition (S22) receives the plan's skill split and the error to include.
- Web: "Plan de hoy" card on the Home (`/map`) with items, progress and "Continuar".

**Out (and where it goes):**

- Review cards in the plan are listed as a count until S25 makes them playable · day completion by daily XP goal → S27 (here the plan stores "done items"; `completed` is set by S27) · `speaking_feeling` +10 s prep (served by S16 timers, rule here) · My mistakes screen → S32.

## Product rules

- Generated the night before at 02:00 local, and on demand (KB 07 §2).
- Composition table, split, extra rules (KB 07 §2).
- The plan is a suggestion; the learner can play more map stages (KB 07 §2).
- Error bank fields and states (KB 07 §3); fixed taxonomy (`error_categories`, S15).
- Initial error bank from the placement (KB 04 §3.5).

## Design

### API

| Method + path | Access | Prerequisites | Rate | Does |
| --- | --- | --- | --- | --- |
| `GET /api/me/daily-plan` | session | placement confirmed | `reads` | Today's plan (local date from the profile timezone), building it if missing |

### Data

Tables above (data-model §5). Settings: split percentages, previous-sublevel share, composition per minutes, target-date window 21, error-bank thresholds.

### Jobs · AI

`plans.nightly` (cron hourly, per-timezone batch), `error_bank.decay` (daily). No AI calls: the engine only decides what; S16 generates.

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/map` | Adds the plan prefetch | `DailyPlanCard` (module `plan`) | `/map` (updated) |

## Decisions

- Plan built per local date with a unique (`user_id`, `plan_date`) so the nightly job and on-demand build cannot duplicate it.

## Tasks

1. [ ] Tables + migration.
2. [ ] Plan rules + error-bank rules with KB-example tests (each minutes option, split rounding, no-zero rule, type repetition, target date).
3. [ ] Use cases + reactions (graded attempt, placement confirmed) with PGlite tests.
4. [ ] Jobs (fixed clock tests across timezones, idempotency).
5. [ ] Route + test; `DailyPlanCard` on the Home.
6. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — For each daily-minutes option the plan has the KB composition · *verify:* rule tests.
- [ ] AC2 — Skill split follows 40/25/35 with no skill at 0 for ≥ 10 minutes · *verify:* rule tests.
- [ ] AC3 — A learner in Bogotá and one in Madrid get their plan built at their 02:00 · *verify:* job test with a fixed clock.
- [ ] AC4 — Opening the app without a plan builds one; building twice gives one plan · *verify:* tests.
- [ ] AC5 — Errors from grading update the bank; `improving` and `mastered` follow the KB rules · *verify:* rule + use-case tests.
- [ ] AC6 — Home shows the plan card and progress after playing a stage · *verify:* manual.

## Docs to update

- [ ] `data-model.md` · `api-access.md` · `jobs.md` · `seo-registry.md` (Home row) · CHANGELOG.

## Open questions

- "Correct use of the structure" for `improving`: proposal — an attempt that practises the category (`exercise.errors_to_include` contains it) and has no error of that category. `[por confirmar]`

## Follow-ups

## Close-out
