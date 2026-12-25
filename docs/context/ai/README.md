# AI — overview

How Unblock uses AI. Product rules (capabilities, providers, rubrics, limits): [`../knowledge-base/14-ia.md`](../knowledge-base/14-ia.md). Security for prompts: [`../security.md`](../security.md) (LLM01, LLM02, LLM05, LLM10). Status: planned; S04 and S05 measure providers and fill the values marked `[S04]` / `[S05]`.

## 1. Read order

| File | Owns |
| --- | --- |
| This file | Principles, capabilities, modalities and providers at a glance |
| [`gateway.md`](gateway.md) | Code structure, `ai.run` pipeline, capability definition, adapters, routing, usage, cost and limits |
| [`prompts.md`](prompts.md) | Prompt storage and versions, rendering, language rules, personal data, memories retrieval |
| [`speech.md`](speech.md) | Listening (TTS), speaking (recording → STT), pronunciation: formats, options, providers, configuration |
| [`exercise-types.md`](exercise-types.md) | Each exercise type: modality, capability chain, timers, grading, template settings |
| [`grading.md`](grading.md) | Automatic scoring, AI evaluation, score combination, feedback, error classification |
| [`evaluation.md`](evaluation.md) | Golden sets, spikes, quality thresholds, provider changes |
| [`workflow.md`](workflow.md) | Recipes and the AI checklist |

## 2. Principles

- **Capabilities, not providers (D-10).** Code asks for a capability with a fixed contract: `ai.run('answer.evaluate', input, context)`. Which provider and model answers is a row in `ai_routes`, editable in the admin without a deploy.
- **Rules decide, AI produces (D-12).** Daily plan, score aggregation, mastery and unlocks are deterministic code. AI generates content, grades open answers, writes tone and extracts memories.
- **Every output is validated.** Zod schema, retries, fallback, controlled failure. AI text is data rendered as text; it never triggers actions.
- **Every call is measured.** `ai_calls`: provider, model, prompt version, tokens or audio seconds, estimated cost, latency, status.
- **Free first, paid when needed (D-11).** Free tiers change often: every limit or price is written with the date it was checked.
- **Automatic when possible.** Choice, true/false, dictation distance and word order never call AI.

## 3. Capabilities (KB 14 §2)

| Capability | Modality | Operation | Initial provider (to confirm in S04/S05) |
| --- | --- | --- | --- |
| `exercise.generate` | text → JSON | structured | Gemini Flash |
| `answer.evaluate` | text → JSON | structured | Gemini Flash |
| `tone.chat` | text → short text | structured | Groq (GPT OSS 120B) |
| `content.draft` | text → JSON | structured | Gemini |
| `memory.extract` | text → JSON | structured | Gemini Flash |
| `memory.embed` | text → vector | embed | Gemini embeddings |
| `speech.transcribe` | audio → text | transcribe | Groq Whisper |
| `speech.pronounce` | audio + reference text → scores | assessPronunciation | Azure Speech Pronunciation Assessment |
| `speech.synthesize` | text → audio | synthesize | Azure Speech neural TTS |

Phase 2: `image.avatar` (image), `voice.realtime` (streaming audio ↔ audio) add operations when their specs start.

## 4. The four skills and the AI behind them

| Skill | What the learner does | AI involved | Details |
| --- | --- | --- | --- |
| Listening (L) | Hears generated work audio, answers | `exercise.generate` (script) → `speech.synthesize` (cached audio); grading automatic or `answer.evaluate` | [`speech.md`](speech.md) §2 |
| Speaking (S) | Records an answer or reads aloud | `speech.transcribe` + `speech.pronounce` → `answer.evaluate` | [`speech.md`](speech.md) §3–§4 |
| Reading (R) | Reads a generated work text, answers | `exercise.generate`; grading automatic or `answer.evaluate` | [`exercise-types.md`](exercise-types.md) |
| Writing (W) | Writes a real work text | `answer.evaluate` with the template rubric | [`grading.md`](grading.md) |
