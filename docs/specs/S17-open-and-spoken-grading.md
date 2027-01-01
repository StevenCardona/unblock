# S17 — Open and spoken grading

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M3 — Exercises and placement ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · ai |
| Branch | `spec/s17-open-and-spoken-grading` |
| Depends on | S16 |
| Product (KB) | KB 05 §3, §5; KB 14 §3–§4, §6; KB 13 §2–§4 (voice consent, retention) |
| Read first | [`ai/grading.md`](../context/ai/grading.md), [`ai/speech.md`](../context/ai/speech.md), [`backend/integrations.md`](../context/backend/integrations.md) §1, [`backend/jobs.md`](../context/backend/jobs.md) |

## Goal

Written answers and recorded speech are graded asynchronously with the template rubric: audio is uploaded directly to storage, validated, transcribed, scored for pronunciation and evaluated; scores are combined per skill and rounded; the learner gets the KB feedback (score split, what went well, up to 3 corrections, corrected version, pronunciation marks) with errors classified into categories. Failures never hurt progress.

## Scope

**In:**

- Module `media`: presigned upload for an attempt, confirm, validation (size + magic bytes WebM/Ogg/MP4), job `media.retention` (90 days for practice audio).
- Voice-processing consent required before the first audio upload (`consent.voice_required`).
- Submit for open/spoken types → `202`, job `exercise.grade` → `GradeAttemptUseCase` (pipeline of grading.md §3).
- Rules: combine criteria into skill scores with template weights, round AI scores to multiples of 5, clamp 0–100; feedback assembly with max 3 corrections (`gentle` style = 2, used once S26 exists).
- Table `attempt_errors` (category keys validated against `error_categories`); `exercise_ratings` (👍/👎 + optional reason).
- Retry once for production types (`is_retry`, does not change the stage score).
- Entitlement `speaking_minutes` consumed per graded audio minute (`usage_counters` keeps whole numbers: decide how answers shorter than a minute add up); technical audio limit (60 min/day).
- Prompt versions stored on the attempt.

**Out (and where it goes):**

- Error bank and SRS from these errors → S24, S25 · mastery updates → S22 · retry XP → S27 · concept links in feedback → S30 · save ⭐ → S32.

## Product rules

- Feedback content and order (KB 05 §3); errors classified into the fixed taxonomy (KB 07 §3).
- Rubrics: `WRITE_TASK` and spoken answers (KB 14 §4); calibration by sublevel via descriptors; rounding to 5.
- Audio formats, max duration type + 5 s, max 2 MB, direct upload with short presigned URL (KB 05 §5).
- Retention: practice audio 90 days, placement audio kept, transcripts kept (KB 13 §3).
- Controlled failure: "No pudimos calificar esta respuesta. No afecta tu progreso." (KB 14 §3).
- Voice consent before the first spoken exercise (KB 13 §2).

## Design

### API

| Method + path | Access | Prerequisites | Entitlement | Rate | Does |
| --- | --- | --- | --- | --- | --- |
| `POST /api/media/uploads` | session | owner of attempt, voice consent | — | `uploads` | Presigned PUT (5 min, exact type, ≤ 2 MB) |
| `POST /api/attempts/:attemptId/submit` | session | owner, open | `speaking_minutes` (spoken) | `ai` | Open/spoken: validates audio or text, enqueues grading → `202` |
| `GET /api/attempts/:attemptId` | session | owner | — | `reads` | Adds `gradingStatus` and feedback when graded (polled) |
| `POST /api/attempts/:attemptId/retry` | session | production type, not retried yet | — | `writes` | Creates the retry attempt |
| `PUT /api/exercises/:exerciseId/rating` | session | has an attempt on it | — | `writes` | 👍/👎 with optional reason |
| `POST /api/me/consents/voice` | session | — | — | `writes` | Records the voice-processing consent |

### Data

`attempt_errors`, `exercise_ratings`; attempts columns for transcript, criteria, feedback, corrected version. Settings: audio limits, retention days, rounding step, max corrections.

### Jobs · AI

`exercise.grade`, `media.retention`. Capabilities `speech.transcribe`, `speech.pronounce`, `answer.evaluate` (rubric prompts per production template), classification-only prompt for dictation errors.

## Decisions

- Grading status by polling in the MVP (SSE only if latency proves it necessary; then a decision row).

## Tasks

1. [ ] Media module: presign, confirm, magic-byte validation, retention job; tests with fake storage.
2. [ ] Voice consent endpoint + check.
3. [ ] Grading use case + rules (combine, round, clamp, feedback assembly) with table tests from KB 14 §4 examples.
4. [ ] Error classification with unknown-key drop and logging; `attempt_errors`.
5. [ ] Retry and rating endpoints; `speaking_minutes` consumption; the gateway limit of graded audio minutes per day (KB 14 §6, moved from S04).
6. [ ] Golden-set run for `WRITE_TASK` and spoken answers with the chosen providers; record MAE.
7. [ ] Route and job tests (idempotent grading, failure path → `failed` without progress change).
8. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — A Chrome (WebM) and a Safari (MP4) recording upload, validate and get graded with transcript, pronunciation marks and feedback · *verify:* manual with real providers + test with fake.
- [ ] AC2 — A file with a wrong magic number or > 2 MB is rejected · *verify:* tests.
- [ ] AC3 — Written answers get rubric scores rounded to 5, max 3 corrections, a corrected version · *verify:* tests + real sample.
- [ ] AC4 — Provider failure after retries/fallback marks the attempt `failed` with the friendly code; no score stored · *verify:* scripted fake test.
- [ ] AC5 — Grading twice the same attempt changes nothing (idempotent) · *verify:* job test.
- [ ] AC6 — Upload without voice consent → `consent.voice_required` · *verify:* route test.
- [ ] AC7 — Practice audio older than 90 days is deleted; placement audio is kept · *verify:* job test with a fixed clock.
- [ ] AC8 — Golden-set MAE recorded and within the thresholds, or the gap is reported to the user · *verify:* close-out.

## Docs to update

- [ ] `data-model.md` §4 · `api-access.md` · `jobs.md` · `ai/grading.md` · `feature-access.md` (`speaking_minutes`) · CHANGELOG.

## Open questions

## Follow-ups

## Close-out
