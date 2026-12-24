# S22 — Stage sessions and progression

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M4 — The path ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts |
| Branch | `spec/s22-stage-sessions-progression` |
| Depends on | S18 |
| Product (KB) | KB 04 §3.4, §4–§5; KB 06 §4–§6; KB 12 §4 (`daily_stages`) |
| Read first | [`backend/architecture.md`](../context/backend/architecture.md), [`backend/api-access.md`](../context/backend/api-access.md), [`ai/exercise-types.md`](../context/ai/exercise-types.md) |

## Goal

After placement, the learner plays stages: a stage session builds its exercises from the stage anatomy at each skill's sublevel, scores the stage as a duration-weighted average, awards stars, updates mastery and can-do mastery, calibrates levels during the first 20 attempts, promotes sublevels, unlocks the next stage, and the final challenge completes the world. The map level and season follow the skills.

## Scope

**In:**

- Tables `learning_sessions` (kind `stage` · `final_challenge`; S25 and S32 add `review` and `practice`), `user_world_progress`, `user_stage_progress`, `can_do_mastery`; `skill_levels` mastery fields.
- Rules (pure, table-tested): stage composition by anatomy (context, input with 3–5 key phrases, guided practice, production) and skill split; stage score (duration-weighted); stars 70/85/95; mastery (last 15 at current sublevel, 5 most recent ×2, excluding integrity alerts); can-do mastery; calibration (first 20 attempts: ≥ 90 up, < 50 down, max 2 each, never down after); promotion (mastery ≥ 80 with ≥ 10 attempts; stop at .3); map level (highest level of ≥ 2 skills); unlocks (next stage; final challenge after all stages; world completed at ≥ 75).
- Use cases: start stage session (or resume), next exercise, finish session; final challenge session; reaction to "placement confirmed" (unlock first stage of the first world); reaction to graded attempts (mastery, calibration, promotion).
- Entitlement `daily_stages` (unlimited in the free plan) checked on start.
- Events emitted for later specs: `stage.completed`, `world.completed`, `sublevel.promoted`, `level.calibrated`.
- Key phrases of each stage recorded on the session (consumed by S25 for SRS and S31 for notes).

**Out (and where it goes):**

- UI → S23 · XP, gems (+30 on promotion), celebrations → S27/S28 · daily plan → S24 · tips shown in the stage → S23 (served here) · guide lines with tone → S26 · level exam → backlog.

## Product rules

- Stage anatomy and score (KB 06 §4); complexity rule (KB 06 §5, from S16).
- Stage pass 70, retry with new exercises immediately; repeat to improve stars (KB 04 §5).
- World completed: all stages passed + final challenge ≥ 75 (KB 04 §5).
- Mastery and what counts (KB 04 §4); calibration (KB 04 §3.4) with the learner message; promotion inside a level automatic with celebration (KB 04 §5).
- .3 → next level needs the level exam: phase 2, skill stays at .3 with "Próximamente" (KB 04 §6).
- Map level and seasons; replay of worlds when the season is done (KB 04 §5).
- Tips never repeat before all have been shown (KB 06 §6).

## Design

### API

| Method + path | Access | Prerequisites | Entitlement | Rate | Does |
| --- | --- | --- | --- | --- | --- |
| `POST /api/stages/:stageId/sessions` | session | placement confirmed (`placement.required`); stage unlocked (`stage.locked`) | `daily_stages` | `writes` | Starts or resumes a session; returns its plan |
| `GET /api/stage-sessions/:sessionId` | session | owner | — | `reads` | Session state: phase, exercises done, current attempt id, tip |
| `POST /api/stage-sessions/:sessionId/next` | session | owner; in progress | — | `ai` | Creates the next attempt (S16) |
| `POST /api/stage-sessions/:sessionId/finish` | session | owner; all graded (`stage_session.pending_grading`) | — | `writes` | Stage score, stars, unlocks, events; returns the result |
| `GET /api/me/skills` | session | placement confirmed | — | `reads` | Sublevel, label, mastery, attempts at sublevel, calibration state per skill |

`GET /api/map` and `GET /api/worlds/:worldKey` (S15) now return real progress and lock reasons.

### Data

Tables above (data-model §5; `learning_sessions` added there). Settings: pass 70, stars 70/85/95, world 75, mastery window 15 and recent weight, promotion 80/10, calibration 20/90/50/2.

## Decisions

- One `learning_sessions` table for stage, final challenge, review and practice sessions (kind + nullable stage id + scope) instead of one table per flow: same lifecycle, simpler queries.
- Mastery and calibration run when an attempt is graded (in the grading job's transaction through the progression use case), not at session finish, so partial sessions still count.

## Tasks

1. [ ] Tables + migration.
2. [ ] Rules + table tests with KB examples (every threshold at its edge).
3. [ ] Use cases with the fake AI: full stage, failed stage retry, final challenge, world completion, calibration up/down, promotion stop at .3, map level change.
4. [ ] Routes + route tests; map/world views updated.
5. [ ] Events documented in `backend/modules.md`.
6. [ ] Real-provider run of one stage per skill mix; content sample reviewed by the user.
7. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — A stage session builds exercises following the anatomy at each skill's sublevel · *verify:* use-case test + real sample.
- [ ] AC2 — Stage score, stars and unlock follow KB 04 §5 at every threshold edge · *verify:* rule tests.
- [ ] AC3 — Mastery excludes integrity-flagged attempts and uses the last 15 at the current sublevel · *verify:* rule tests.
- [ ] AC4 — Calibration moves a level at most twice each way in the first 20 attempts and never down after · *verify:* tests.
- [ ] AC5 — Promotion happens at ≥ 80 with ≥ 10 attempts and stops at .3 · *verify:* tests.
- [ ] AC6 — Final challenge ≥ 75 completes the world and the map reflects it · *verify:* test + API call.
- [ ] AC7 — Starting a locked stage → `409 stage.locked` · *verify:* route test.

## Docs to update

- [ ] `data-model.md` §5 · `api-access.md` · `backend/modules.md` · `feature-access.md` (`daily_stages`) · CHANGELOG.

## Open questions

- How many exercises does a stage have per phase? KB 06 §4 gives the phases and KB 07 §2 says "1 paso (4 ejercicios)" for 10 minutes and "3 ejercicios" for 5. Proposal: 4 exercises by default (input 1, guided 2, production 1), 3 for the 5-minute plan. `[por confirmar]`
- Final challenge composition (types and count). `[por confirmar]`

## Follow-ups

## Close-out
