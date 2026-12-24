# S18 — Placement test API

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M3 — Exercises and placement ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts |
| Branch | `spec/s18-placement-test-api` |
| Depends on | S16, S17 |
| Product (KB) | KB 04 §1–§3; KB 05 §4 (placement integrity); KB 12 §4 (`placement_retake`) |
| Read first | [`backend/architecture.md`](../context/backend/architecture.md) §3–§5, [`backend/api-access.md`](../context/backend/api-access.md), [`ai/grading.md`](../context/ai/grading.md) |

## Goal

The API runs the adaptive placement test: fixed sections (preparation, Listening, Reading, Writing, Speaking), a staircase per skill that picks the sublevel of the next item, resume between sections, strict integrity, and a result per skill with confidence. Confirming the result creates the learner's skill levels and leaves explore mode. Retaking replaces all levels and keeps the history.

## Scope

**In:**

- Tables `assessments` (kind `placement`; status, current section, per-section state), `assessment_items` (section, skill staircase step, links to `attempts`), `skill_levels`, `skill_level_history`. `assessments` is generic so the phase 2 level exam reuses it.
- Rules (pure, table-tested): staircase step (first item ±2, then ±1; ≥ 80 up, 60–79 stay, < 60 down; bounds 1–15), items that feed two skills by their split, skill result (score-weighted average of sublevels with score ≥ 60, else one below the lowest tried), confidence (last 2 items within ±1).
- Section plan per KB 04 §3.2 (item types and counts) as configuration in the use case, sublevels from the staircase.
- Use cases: start (or resume) test, start section, next item, submit item (delegates grading to S16/S17), finish section, abandon section (restart with new items), get result, confirm result, retake.
- Integrity in placement: tab hidden > 5 s → item 0; 3 exits → section invalid and restarted (KB 05 §4).
- Retake: `placement_retake_cooldown_days` (setting, 0) and `placement_retake` entitlement; replaces all levels, resets calibration, writes history.
- Confirm creates `skill_levels` (with `calibration_*` counters at 0) and records the "placement completed" event other modules react to.

**Out (and where it goes):**

- UI → S21 · 50 XP + 100 gems on confirm → S27/S28 (they read the confirmed placement; a backfill grants them to learners who confirmed before) · initial error bank load → S24 · first daily plan → S24 · unlock of the first stage → S22 · calibration during the first 20 attempts → S22 · level exam → backlog.

## Product rules

- Structure, item types, timings and order fixed (KB 04 §3.2): Listening audio max 2 plays; Writing without paste or browser spell-check; Speaking recorded.
- Start of each staircase = onboarding slider sublevel (KB 04 §3.3; S13 hypothesis).
- Exit between sections and resume later; leaving mid-section restarts that section with new items (KB 04 §3.6).
- Retake any time (cooldown 0, configurable) and replaces all levels; history keeps every result (KB 04 §3.6).
- Sublevel stored as an integer 1–15; the label is computed (KB 04 §2).
- Placement audio is kept (KB 13 §3) — S17 retention already exempts it.

## Design

### API

| Method + path | Access | Prerequisites | Entitlement | Rate | Does |
| --- | --- | --- | --- | --- | --- |
| `POST /api/placement-tests` | session | onboarding completed; cooldown passed (`placement.cooldown`) | `placement_retake` (from the 2nd test) | `writes` | Starts a test or returns the one in progress |
| `GET /api/placement-tests/current` | session | — | — | `reads` | Test state: sections with status, current section, progress |
| `POST /api/placement-tests/:testId/sections/:section/start` | session | owner; previous sections done | — | `writes` | Starts (or restarts) a section |
| `POST /api/placement-tests/:testId/sections/:section/next-item` | session | owner; section in progress | — | `ai` | Generates/reuses the next item at the staircase sublevel and creates its attempt |
| `POST /api/placement-tests/:testId/sections/:section/abandon` | session | owner | — | `writes` | Marks the section to restart with new items |
| `GET /api/placement-tests/:testId/result` | session | owner; all sections done and graded (`placement.not_finished`) | — | `reads` | Sublevel + confidence + can-do per skill, strength, focus, first errors |
| `POST /api/placement-tests/:testId/confirm` | session | owner; result ready; not confirmed | — | `writes` | Writes `skill_levels` + history, ends explore mode |

Item submission reuses `POST /api/attempts/:attemptId/submit` (S16/S17); the placement use case reacts when the attempt is graded.

### Data

Tables above (data-model §4–§5). Settings: `placement_retake_cooldown_days`, integrity thresholds (5 s, 3 exits).

## Decisions

- The section plan lives in code (a typed constant citing KB 04 §3.2), not in the database: it changes only with the product rule.

## Tasks

1. [ ] Tables + migration.
2. [ ] Rules + table tests with the KB examples (staircase, dual-skill items, result, confidence, bounds).
3. [ ] Use cases with the fake AI: full run, resume, abandon section, integrity invalidation, retake replacing levels.
4. [ ] Routes + route tests (prerequisite codes, owner 404, cooldown, entitlement).
5. [ ] Event for "placement confirmed" consumed later by S22, S24, S27, S28 (documented in `backend/modules.md`).
6. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — A scripted run (fake grader with chosen scores) produces the KB result and confidence per skill · *verify:* use-case test.
- [ ] AC2 — Leaving between sections resumes at the next section; leaving mid-section restarts it with new items · *verify:* tests.
- [ ] AC3 — Tab hidden > 5 s scores the item 0; the 3rd exit invalidates the section · *verify:* tests.
- [ ] AC4 — Confirm creates 4 `skill_levels` and a history row; a second confirm is refused · *verify:* test.
- [ ] AC5 — Retake replaces all levels and keeps both results in history; cooldown and entitlement are checked · *verify:* tests.
- [ ] AC6 — A full run against the real providers takes ~10–12 min of content and stays within AI cost estimates · *verify:* manual run noted in close-out.

## Docs to update

- [ ] `data-model.md` §4–§5 · `api-access.md` · `backend/modules.md` (event) · CHANGELOG.

## Open questions

- If the microphone fails, KB 04 §3.2 offers "hacer Speaking después": does the result wait for Speaking, or is Speaking set from the hypothesis until done? `[por confirmar]` (proposal: result is shown with Speaking "pendiente" and the slider sublevel, low confidence, until the section is done).

## Follow-ups

## Close-out
