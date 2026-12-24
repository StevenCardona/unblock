# S16 — Exercise engine

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M3 — Exercises and placement ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · ai |
| Branch | `spec/s16-exercise-engine` |
| Depends on | S04, S05, S15 |
| Product (KB) | KB 05 §1–§2, §4; KB 06 §5 (complexity rule); KB 14 §3, §6 |
| Read first | [`ai/exercise-types.md`](../context/ai/exercise-types.md), [`ai/grading.md`](../context/ai/grading.md) §1–§2, [`backend/architecture.md`](../context/backend/architecture.md) |

## Goal

The API can produce any of the 10 MVP exercise types for a learner context (sublevel, world, role, can-do, errors to include), reuse exercises from the shared pool, create attempts, enforce timers and audio replay limits on the server, record integrity events and grade the automatic types instantly. It is the engine that placement (S18), stages (S22) and review (S25) call.

## Scope

**In:**

- Tables `exercise_templates`, `exercises`, `attempts`, `integrity_events`.
- Seeds: one template per MVP type with skills split, timers, replay limits and rubric (KB 05 §2, KB 14 §4); v1 generation prompts per type.
- Content schemas per type in `packages/contracts/src/exercises/content/` (the player renders them; answer keys never sent to the client).
- Rules: complexity level `min(seniority − 1, cap by English level)` with minimum basic (KB 06 §5); pool eligibility; automatic scoring (choice, true/false, word order, dictation distance).
- Use cases (internal, called by other modules): `BuildExerciseRequest`, `GetOrGenerateExercise` (pool first, then `exercise.generate`; TTS for listening content), `CreateAttempt`, `SubmitAutomaticAttempt`, `RecordIntegrityEvent`, `GetAttemptAudio` (presigned URL + replay count).
- Learner routes for attempts that already exist inside a session.
- Job `exercise.pregenerate` (fills the pool for upcoming requests).

**Out (and where it goes):**

- Open and spoken grading, feedback, ratings → S17 · creating sessions (placement, stage, review) → S18, S22, S25 · error bank → S24 · mastery → S22.

## Product rules

- Template → exercise (generated, JSON validated) → attempt (KB 05 §1).
- Shared pool: reuse with another learner of the same sublevel, role and world who has not seen it; exercises built from personal errors are not shared (KB 05 §1).
- Each exercise is generated at the sublevel of its primary skill (KB 04 §2).
- Timers and replay limits per type (KB 05 §2); server enforces with a tolerance (security.md).
- Integrity measures by context (KB 05 §4): practice → logged, first gentle warning, no score effect; placement rules applied by S18. Serious alerts → `counts_for_mastery = false`.
- Automatic grading for choice, true/false, word order, dictation (case and punctuation weigh little) (KB 05 §2).
- Technical generation limit 120 calls/day per user (KB 14 §6) — system pre-generation is not counted per user.

## Design

### API

| Method + path | Access | Prerequisites | Rate | Does |
| --- | --- | --- | --- | --- |
| `GET /api/attempts/:attemptId` | session | owner | `reads` | Exercise content (no answer key), timers, status, result if graded |
| `POST /api/attempts/:attemptId/submit` | session | owner, open, within time + tolerance | `writes` | Automatic types: grades now → `200` with result. Open/spoken → S17 (`202`) |
| `GET /api/attempts/:attemptId/audio/:index` | session | owner, replay limit | `reads` | Presigned URL; counts plays; beyond the limit → `409 attempt.audio_limit_reached` |
| `POST /api/attempts/:attemptId/integrity-events` | session | owner | `writes` | Records `tab_hidden`, `blur`, `paste_blocked`, `typing_anomaly` with duration |

### Data

`exercise_templates`, `exercises`, `attempts`, `integrity_events` (data-model §4). Settings: timer tolerance seconds, pool reuse window, pre-generation thresholds.

### Jobs · AI

`exercise.pregenerate` (system calls). `exercise.generate` prompts per type, fake outputs per content schema.

## Decisions

- `attempts.prompt_version_id` is added (grading prompt version, KB 14 §3.1) — resolves the data-model gap noted in the first architecture pass.
- Word-order partial credit: per open question.

## Tasks

1. [ ] Content schemas per type (contracts) + templates seed + v1 prompts.
2. [ ] Tables + migration (incl. `attempts.prompt_version_id`).
3. [ ] Rules + table tests: complexity level, pool eligibility, automatic scores (KB examples).
4. [ ] Use cases + tests on PGlite with the fake AI (pool hit, pool miss → generate, personal-error exercise not shared, TTS cached).
5. [ ] Routes + route tests (owner 404, time tolerance, replay limit, answer key never returned).
6. [ ] Pre-generation job + idempotency test.
7. [ ] Generation sample with the real provider: 3 exercises per type reviewed by the user (level fit, no technical-knowledge questions).
8. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — For each MVP type, `GetOrGenerateExercise` returns schema-valid content at the requested sublevel · *verify:* use-case tests (fake) + real sample.
- [ ] AC2 — A second learner with the same sublevel/role/world gets the pooled exercise; a personal-error exercise is never reused · *verify:* tests.
- [ ] AC3 — Automatic types grade on submit with the KB rules · *verify:* rule tests with KB examples.
- [ ] AC4 — The answer key never appears in any learner response · *verify:* route tests.
- [ ] AC5 — Audio beyond the replay limit is refused · *verify:* route test.
- [ ] AC6 — Submitting after time + tolerance records an integrity event and is handled per KB (what was sent is graded) · *verify:* test.
- [ ] AC7 — The user approved the real generation sample · *verify:* close-out.

## Docs to update

- [ ] `data-model.md` §4 · `ai/exercise-types.md` · `api-access.md` · `jobs.md` · `decisions.md` · CHANGELOG.

## Open questions

- `SENTENCE_BUILD` word order: all-or-nothing or partial credit? KB 05 says "automático" only. `[por confirmar]`
- Server timer tolerance (proposal: 3 s).

## Follow-ups

## Close-out
