# S04 — AI gateway and text spike

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M0 — Foundation ([roadmap](../context/project/roadmap.md)) |
| Areas | ai · db · api |
| Branch | `spec/s04-ai-gateway-text-spike` |
| Depends on | S03 |
| Product (KB) | KB 14 §1–§6, KB 13 §4 |
| Read first | [`ai/README.md`](../context/ai/README.md), [`ai/gateway.md`](../context/ai/gateway.md), [`ai/prompts.md`](../context/ai/prompts.md), [`ai/evaluation.md`](../context/ai/evaluation.md) |

## Goal

The AI Gateway runs `ai.run(capability, input, context)` end to end with validation, limits, routing, prompts, retries, fallback and call logging; the fake, Gemini and Groq adapters exist; the golden-set runner measures the text capabilities. We know — with numbers and dates — whether the free providers grade and generate well enough.

## Scope

**In:**

- `apps/api/src/ai/`: gateway, capability registry, `defineCapability`, adapter interface and registry, fake adapter, Gemini adapter (structured, embed), Groq adapter (structured), prompts repository + renderer, routes repository, `ai_calls` repository, usage limits.
- Capabilities defined: `answer.evaluate`, `exercise.generate`, `tone.chat`, `memory.extract`, `memory.embed`, `content.draft` (schemas + v1 prompts). Only `answer.evaluate` and `exercise.generate` are measured deeply here.
- Tables `ai_routes`, `prompts`, `ai_calls`, `ai_evaluations`, `golden_cases`; seeds for routes and v1 prompts.
- Settings: technical AI limits (KB 14 §6), golden-set thresholds (KB 14 §5).
- Golden-set runner CLI (`pnpm --filter @unblock/api ai:evaluate`) and the first cases: `WRITE_TASK` (≥ 20 team-made answers with human scores for the spike; target 50 later) and a generation sample per MVP template family.
- `AI_FAKE` env flag and production refusal.

**Out (and where it goes):**

- Speech operations and adapters → S05 · exercise templates and the exercise engine → S16 · admin AI console → S42.

## Product rules

- Capabilities, contracts and initial providers (KB 14 §2); prompts versioned, JSON output validated, max 2 retries then fallback, controlled error (KB 14 §3).
- Learner text delimited and declared as data; minimal personal data (KB 14 §3, KB 13 §4).
- Temperatures: 0–0.3 grading, ~0.7 generation (KB 14 §3).
- Technical limits per user: 120 generation calls/day, 60 graded audio minutes/day, 10 evaluation calls/min (KB 14 §6).
- Golden-set approval: MAE ≤ 8 and ≤ 2 points worse than current (KB 14 §5).
- AI scores rounded to multiples of 5 (KB 14 §4) — applied by grading rules in S17, measured here.

## Design

### Data

`ai_routes`, `prompts`, `ai_calls`, `ai_evaluations`, `golden_cases` as in [`data-model.md`](../context/data-model.md) §10.

### AI

| Capability | Route (initial) | Spike measure |
| --- | --- | --- |
| `answer.evaluate` | Gemini Flash (fallback: Groq) | MAE vs human scores on `WRITE_TASK`, invalid-output rate, latency p50/p95 |
| `exercise.generate` | Gemini Flash (fallback: Groq) | Human review of N generated exercises per template family: level fit, correctness, schema validity |
| `memory.embed` | Gemini embeddings | Vector dimension (fixes the `vector(n)` column for S26) |
| `tone.chat`, `memory.extract`, `content.draft` | as KB 14 §2 | Smoke run only |

## Decisions

- Provider SDK vs plain HTTP per adapter: pick the lighter maintained option; note why.
- Embedding dimension recorded as a decision row (changing it later = re-embed).

## Tasks

1. [ ] Check free-tier limits, prices and data-use terms of Gemini and Groq **today**; write them with the date in the close-out and KB 14.
2. [ ] Tables + migration + seeds (routes, v1 prompts as seed files under `packages/db/src/seeds/prompts/`).
3. [ ] Gateway pipeline (validate → limits → route → prompt → adapter → validate output → retry/fallback → log) with unit tests on a scripted fake adapter.
4. [ ] Fake adapter producing schema-valid outputs; `AI_FAKE` flag.
5. [ ] Gemini and Groq adapters with recorded-response tests.
6. [ ] Capability definitions (schemas) for the six text capabilities.
7. [ ] Golden-set runner + `WRITE_TASK` cases (team-made, no personal data) + generation sampling script.
8. [ ] Run the spike: MAE, invalid rate, latency, cost estimate; human review of generations.
9. [ ] Close-out with results and a recommendation per capability; user decides initial routes for text (part of P-4).

## Acceptance criteria

- [ ] AC1 — `ai.run('answer.evaluate', …)` with the fake adapter returns a validated output and writes an `ai_calls` row · *verify:* test.
- [ ] AC2 — Invalid output → 2 retries → fallback → `ai.unavailable`; each provider call logged with its status · *verify:* scripted-adapter test.
- [ ] AC3 — Per-user limits refuse with `ai.limit_reached`; system calls skip them but are logged · *verify:* test.
- [ ] AC4 — A missing prompt variable fails rendering; learner text with a fake closing tag is neutralised · *verify:* tests.
- [ ] AC5 — The runner prints MAE, max error, invalid rate, p50/p95 and cost, and writes `ai_evaluations` · *verify:* run output in close-out.
- [ ] AC6 — Spike results for `answer.evaluate` and `exercise.generate` recorded with dates; limits and prices dated in KB 14 · *verify:* close-out + KB diff.
- [ ] AC7 — The API refuses to start with `AI_FAKE=true` in production · *verify:* test.
- [ ] AC8 — No provider SDK import outside `ai/adapters/` · *verify:* lint rule.

## Docs to update

- [ ] KB 14 (dated limits and prices; initial text routes) · `ai/*` if the pipeline changed · `data-model.md` §10 · `decisions.md` (embedding dimension, initial routes) · CHANGELOG.

## Open questions

- Who writes and scores the first `WRITE_TASK` golden cases (the user, or agents drafting + user scoring)?
- Budget, if any, to compare a paid model in the spike (KB 14 lists Claude models as the future paid option).

## Follow-ups

## Close-out
