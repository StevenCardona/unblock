# S26 — Communication profile and memories

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M4 — The path ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · ai |
| Branch | `spec/s26-communication-profile-memories` |
| Depends on | S22, S24 |
| Product (KB) | KB 07 §6–§7; KB 14 §1–§2; KB 13 §1, §5 |
| Read first | [`ai/prompts.md`](../context/ai/prompts.md), [`ai/gateway.md`](../context/ai/gateway.md), [`security.md`](../context/security.md) (data sent to providers) |

## Goal

The app learns how to talk to each learner and what matters to them: a background job reads the learner's free texts, extracts memories (facts, events, preferences, session summaries) with embeddings, and updates the communication profile. Generation and tone prompts receive the profile and up to 5 relevant memories, and guides speak with personalised short lines through `tone.chat`.

## Scope

**In:**

- Tables `communication_profiles`, `user_memories` (pgvector embedding, type, source, `expires_at` for events, archived flag).
- Initial profile on onboarding completion (KB 07 §6 starting values; `english_ratio` from the average level once placement confirms; `correction_style` gentle for 😰/🥶).
- Job `memory.extract`: triggered every 10 new free texts or weekly per learner; input = the learner's own texts only (onboarding `about_me`, open answers in Spanish, 👎 reasons); output = memories + profile changes, validated; embeddings via `memory.embed`.
- Session summary memory when a stage session finishes.
- Retrieval: top 5 memories by similarity to the prompt topic, not archived; job `memory.archive_events` (daily) archives past events.
- Prompt inputs: `exercise.generate`, `answer.evaluate` feedback tone and `tone.chat` receive profile + memories through the gateway context.
- `tone.chat` guide lines: personalised versions of the base lines (S23) with the profile; base line is the fallback.
- Fixed rules enforced in the prompt and in validation: no profanity, max 1 regionalism per message, always `tú`.
- Correction count follows `correction_style` (gentle 2, standard 3) in S17's feedback assembly.

**Out (and where it goes):**

- Learner view and delete of memories ("Lo que la app sabe de mí") → S36 · notification copy with tone → S33 · "Tu caso" → S30.

## Product rules

- Profile fields and starting values; how it learns; only the learner's own words; never assumptions by country or name (KB 07 §6).
- Memory types, max 5 per call, past events archived (KB 07 §7).
- Data sent to providers: only what `security.md` allows (no email, no full name, no birth date).

## Design

### API

No learner endpoints in this spec (the view arrives in S36).

### Data

Tables above (data-model §2). Settings: extraction batch size 10, weekly fallback, memories per prompt 5, similarity threshold.

### Jobs · AI

`memory.extract`, `memory.archive_events`. Capabilities `memory.extract`, `memory.embed`, `tone.chat`; prompts v1 with golden examples (extraction precision checked by hand on 30 sample texts).

## Decisions

- pgvector index type (HNSW) and embedding dimension follow the provider chosen in task 1; recorded in `data.md`.

## Tasks

1. [ ] Capabilities `tone.chat`, `memory.extract` and `memory.embed` with schemas, v1 prompts and routes (moved from S04); choose the embedding model, record its dimension as a decision; tables + migration (pgvector column + index).
2. [ ] Initial profile reaction (onboarding completed, placement confirmed).
3. [ ] Extraction job + validation + embeddings; fake outputs; idempotency.
4. [ ] Retrieval + gateway context wiring for the three capabilities.
5. [ ] `tone.chat` guide lines with fallback; profanity/regionalism checks.
6. [ ] Manual quality review: 30 sample texts → memories and profile changes reviewed by the user.
7. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — After 10 free texts the job stores memories with embeddings and updates the profile · *verify:* job test (fake) + real sample.
- [ ] AC2 — No personal data beyond `security.md` is sent to providers · *verify:* test on the built prompt context.
- [ ] AC3 — Prompts receive at most 5 relevant, non-archived memories · *verify:* use-case test.
- [ ] AC4 — Past events are archived by the daily job · *verify:* job test with a fixed clock.
- [ ] AC5 — Guide lines are personalised and fall back to the base line on failure · *verify:* test + manual.
- [ ] AC6 — The user approved the extraction quality sample · *verify:* close-out.

## Docs to update

- [ ] `data-model.md` §2 · `backend/data.md` (pgvector) · `jobs.md` · `ai/prompts.md` · CHANGELOG.

## Open questions

- Which open answers count as "free texts in Spanish"? Proposal: answers detected as Spanish by the evaluator (`answer.evaluate` returns the language) plus `about_me` and 👎 reasons. `[por confirmar]`

## Follow-ups

## Close-out
