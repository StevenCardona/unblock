# S04 — AI gateway and text spike

| Field | Value |
| --- | --- |
| Status | In progress |
| Milestone | M0 — Foundation ([roadmap](../context/project/roadmap.md)) |
| Areas | ai · db · api |
| Branch | `spec/s04-ai-gateway-text-spike` |
| Depends on | S03 |
| Product (KB) | KB 14 §1–§6, KB 13 §4 |
| Read first | [`ai/README.md`](../context/ai/README.md), [`ai/gateway.md`](../context/ai/gateway.md), [`ai/prompts.md`](../context/ai/prompts.md), [`ai/evaluation.md`](../context/ai/evaluation.md) |

## Goal

The AI Gateway runs `ai.run(capability, input, context)` end to end with validation, limits, routing, prompts, retries, fallback and call logging; the fake, Gemini and Groq adapters exist; the golden-set runner measures the two text capabilities that the learning loop needs first. We know — with numbers and dates — whether the free providers grade and generate well enough.

## Scope

**In:**

- `apps/api/src/ai/`: gateway, capability registry, adapter interface and registry, fake adapter, Gemini and Groq adapters (structured), prompts repository + renderer, routes repository, `ai_calls` repository, usage limits.
- Capabilities `answer.evaluate` and `exercise.generate`: schemas, v1 prompts, measured.
- Tables `ai_routes`, `prompts`, `ai_calls`; seeds for routes and v1 prompts.
- Settings: generation calls per day and evaluation calls per minute (KB 14 §6).
- Golden-set runner CLI (`pnpm --filter @unblock/api ai:evaluate`) and its first cases, as files in the repo: 20 `WRITE_TASK` answers drafted by the agent, with provisional scores by the agent (D-74; target 50 later). Generation sample: 12 exercises reviewed by the user, 4 each of reading, listening (script only) and writing.
- `AI_FAKE` env flag and production refusal.

**Out (and where it goes):**

- `tone.chat`, `memory.extract`, `memory.embed` (and its vector dimension) → S26 · `content.draft` → the first spec that drafts content (S15 or S30) · graded audio minutes → S17 · tables `golden_cases` and `ai_evaluations`, approval thresholds as settings → S42 · Speech operations and adapters → S05 · exercise templates and the exercise engine → S16 · admin AI console → S42.

## Product rules

- Capabilities, contracts and initial providers (KB 14 §2); prompts versioned, JSON output validated, max 2 retries then fallback, controlled error (KB 14 §3).
- Learner text delimited and declared as data; minimal personal data (KB 14 §3, KB 13 §4).
- Free Gemini receives only invented texts: Google uses them and people may read them (D-72).
- Temperatures: 0–0.3 grading, ~0.7 generation (KB 14 §3).
- Technical limits per user: 120 generation calls/day, 10 evaluation calls/min (KB 14 §6).
- Golden-set approval: MAE ≤ 8 and ≤ 2 points worse than current (KB 14 §5).
- AI scores rounded to multiples of 5 (KB 14 §4) — applied by grading rules in S17, measured here.

## Design

### Data

`ai_routes`, `prompts`, `ai_calls` as in [`data-model.md`](../context/data-model.md) §10.

### AI

| Capability | Candidates | Spike measure |
| --- | --- | --- |
| `answer.evaluate` | `gemini-4-hydrogen`, `gemini-3.5-flash-lite`; fallback `openai/gpt-oss-120b` on Groq | MAE vs the provisional reference scores (D-74) on `WRITE_TASK`, invalid-output rate, latency p50/p95 |
| `exercise.generate` | The same | Human review of the 12 exercises: level fit, correctness, schema validity |

## Decisions

- Adapters use plain HTTP (`fetch`), no provider SDK: each one needs a single request.
- Gemini through its Interactions API with `store: false`; its docs call `generateContent` legacy (checked 2026-12-25).
- No paid model in the spike; one is compared only if the free ones miss the thresholds, with a budget agreed then.

## Tasks

1. [x] Free-tier limits, prices and data-use terms of Gemini and Groq, checked and dated in KB 14 §2.1.
2. [x] UUID v7 ids generated in the app (first tables with a generated id; moved from S03). Tables + migration + seeds (routes, v1 prompts as seed files under `packages/db/src/seeds/prompts/`).
3. [x] Gateway pipeline (validate → limits → route → prompt → adapter → validate output → retry/fallback → log) with unit tests on a scripted fake adapter.
4. [x] Fake adapter producing schema-valid outputs; `AI_FAKE` flag.
5. [x] Gemini and Groq adapters with recorded-response tests.
6. [x] Capability definitions (schemas) for `answer.evaluate` and `exercise.generate`.
7. [x] Golden-set runner + `WRITE_TASK` cases (team-made, no personal data) + generation sampling script.
8. [ ] Run the spike (`gemini-4-hydrogen` allows 20 requests per day: grading and generation on different days): MAE, invalid rate, latency, cost estimate; human review of generations.
9. [ ] Close-out with results and a recommendation per capability; user decides initial routes for text (part of P-4).

## Acceptance criteria

- [x] AC1 — `ai.run('answer.evaluate', …)` with the fake adapter returns a validated output and writes an `ai_calls` row · *verify:* test.
- [x] AC2 — Invalid output → 2 retries → fallback → `ai.unavailable`; each provider call logged with its status · *verify:* scripted-adapter test.
- [x] AC3 — Per-user limits refuse with `ai.limit_reached`; system calls skip them but are logged · *verify:* test.
- [x] AC4 — A missing prompt variable fails rendering; learner text with a fake closing tag is neutralised · *verify:* tests.
- [ ] AC5 — The runner prints MAE, max error, invalid rate, p50/p95 and cost · *verify:* run output in close-out.
- [ ] AC6 — Spike results for `answer.evaluate` and `exercise.generate` recorded with dates; limits and prices dated in KB 14 · *verify:* close-out + KB diff.
- [x] AC7 — The API refuses to start with `AI_FAKE=true` in production · *verify:* test.
- [x] AC8 — No provider SDK import outside `ai/adapters/` · *verify:* lint rule.

## Docs to update

- [ ] KB 14 (dated limits and prices; initial text routes) · `ai/*` if the pipeline changed · `data-model.md` §10 · `decisions.md` (initial routes) · CHANGELOG.

## Open questions

None. Answered on 2026-12-25: the agent drafts the golden answers; no paid model for now. On 2026-12-26 the user asked the agent to score them too (D-74).

## Follow-ups

- A person who knows the levels scores the 20 `WRITE_TASK` answers before learners are graded with AI (D-74).

## Close-out

### Spike results, prompts v1 (2026-12-26, one call per case, no retries)

`answer.evaluate`, 20 `WRITE_TASK` answers against the provisional reference scores (D-74). Threshold: MAE ≤ 8 (KB 14 §5).

| Model | Answered | MAE | Max error | Invalid output | p50 / p95 | USD per 1 000 calls |
| --- | --- | --- | --- | --- | --- | --- |
| `openai/gpt-oss-120b` (Groq) | 20 of 20 | 8.25 | 25 | 0% | 1.2 s / 2.0 s | 0.92 |
| `gemini-3.5-flash-lite` | 19 of 20 (one 503) | 13.9 | 45 | 0% | 1.7 s / 4.7 s | 1.11 |
| `gemini-4-hydrogen` | Not measured | — | — | — | — | — |

- `gemini-4-hydrogen` (free) failed 2 of its first 4 calls, so the run was stopped to keep its daily quota; a one-sentence request then got no answer in 90 s.
- Both measured models are too generous with weak answers: an 8-word message, an email the reader cannot understand, an answer without the required points.

`exercise.generate`, 12 exercises per model, read by the agent; the user's review is pending.

| Model | Valid | Finding |
| --- | --- | --- |
| `openai/gpt-oss-120b` (Groq) | 12 of 12 | Correct English and richer situations. 6 of 8 texts outside the length asked, 5 too short and 1 too long; one question asks for a verb tense instead of comprehension |
| `gemini-3.5-flash-lite` | 12 of 12 | 7 of 8 texts shorter than asked. **The A1 reading text has grammar mistakes** ("I am QA tester", "I happy to join"): the prompt lists the target mistakes and the model wrote them |
