# AI — gateway

The code that runs every AI call. Lives in `apps/api/src/ai/`; it is not a module and exposes no learner routes. Layers: [`../backend/architecture.md`](../backend/architecture.md).

---

## 1. Structure

```text
apps/api/src/ai/
  ai-gateway.ts                    AiGateway.run(): the pipeline of §3
  ai.admin-routes.ts               admin: AI routes, prompts and versions, golden-set runs, usage (S42)
  capabilities/
    define-capability.ts
    capability-registry.ts         name → definition; gives run() its typed input and output
    answer-evaluate/answer-evaluate.capability.ts     input and output Zod schemas, operation, prompt key
    exercise-generate/exercise-generate.capability.ts
    …                              one folder per capability
  adapters/
    ai-adapter.ts                  AiAdapter interface (the one allowed interface)
    adapter-registry.ts            provider key → adapter instance
    gemini/gemini.adapter.ts
    groq/groq.adapter.ts
    azure-speech/azure-speech.adapter.ts
    fake/fake.adapter.ts           deterministic outputs for tests, e2e and work without keys
  prompts/  prompts.repository.ts · render-prompt.ts
  routing/  ai-routes.repository.ts
  usage/    ai-calls.repository.ts · check-ai-usage-limits.ts
  speech/   tts-cache.repository.ts · synthesize-cached.ts
  golden-set/  golden-set-runner.ts · run-golden-set.ts · cases/<capability>/<template>.json
```

The AI tables (`ai_routes`, `prompts`, `ai_calls`, `ai_evaluations`, `golden_cases`, `tts_cache`) belong to `ai/`. Modules never import `adapters/`; only `ai-gateway.ts` does (ESLint `no-restricted-imports`).

## 2. Capability definition

```ts
// capabilities/answer-evaluate/answer-evaluate.capability.ts
export const answerEvaluateCapability = defineCapability({
  name: 'answer.evaluate',
  operation: 'structured',
  promptKey: 'answer.evaluate',
  inputSchema: answerEvaluateInputSchema,     // task, learner answer, sublevel, rubric, ui language
  outputSchema: answerEvaluateOutputSchema,   // criteria scores 0–100, errors with category keys, corrected version, feedback
});
```

Schemas live with the capability (internal to the API, not in `packages/contracts`, D-35). Models, temperatures, token limits and timeouts are **not** in code: they are route params (KB 14 §3: temperature 0–0.3 to grade, ~0.7 to generate).

## 3. `ai.run` pipeline

```ts
const evaluation = await this.dependencies.ai.run('answer.evaluate', evaluationInput, {
  userId: actor.userId,
  reference: { attemptId: attempt.id },
});
```

1. **Validate input** with the capability's input schema.
2. **Check limits** (`check-ai-usage-limits.ts`): generation calls per day, graded audio minutes per day, evaluation calls per minute — values from settings (KB 14 §6). System calls (nightly batches, admin drafts) carry no user and skip per-user limits, but are logged.
3. **Resolve the route** from `ai_routes`: provider, model, params (temperature, max output tokens, timeout, price per unit), fallback route.
4. **Load and render the prompt** (active version for the prompt key, [`prompts.md`](prompts.md)).
5. **Call the adapter** operation with the timeout.
6. **Validate output** with the output schema (JSON Schema generated from Zod is sent to providers with structured output). Invalid → retry (max 2) → fallback route → `AppError('ai.unavailable')`.
7. **Record** one `ai_calls` row per provider call (`ok`, `invalid_output`, `error`, `fallback`, `limited`).

Callers handle `ai.unavailable` as the KB says: a grading job marks the attempt `failed` and the learner sees "No pudimos calificar esta respuesta. No afecta tu progreso."

## 4. Adapters

```ts
// adapters/ai-adapter.ts
export interface AiAdapter {
  readonly provider: AiProviderKey;
  generateStructured?(request: StructuredGenerationRequest): Promise<StructuredGenerationResponse>;
  embed?(request: EmbeddingRequest): Promise<EmbeddingResponse>;
  transcribe?(request: TranscriptionRequest): Promise<TranscriptionResponse>;
  assessPronunciation?(request: PronunciationRequest): Promise<PronunciationResponse>;
  synthesize?(request: SpeechSynthesisRequest): Promise<SpeechSynthesisResponse>;
}
```

- An adapter implements **operations**, not capabilities: a new text capability needs no adapter change.
- Only the operations its provider supports; a route pointing a capability to a provider without that operation is rejected when saved.
- Each response returns usage (input/output tokens or audio seconds) for cost.
- The adapter folder is the only place that imports a provider SDK or calls its HTTP API. Keys come from `env`.

## 5. Routing

`ai_routes` row per capability: `provider`, `model`, `params` (JSON: temperature, maxOutputTokens, timeoutMs, pricing per unit, voice settings for TTS), `fallback_route_id`, `active`. Cached 60 s. Changing a route is an audited admin action (S42) after a golden-set run ([`evaluation.md`](evaluation.md)).

## 6. Fake adapter

Deterministic outputs that satisfy every output schema (seeded by input hash): structured JSON, fixed transcripts, pronunciation scores, a short silent audio. Used by unit/use-case tests, Playwright e2e and local work with `AI_FAKE=true`. The API refuses to start with `AI_FAKE=true` in production.

## 7. Usage, cost and limits

- Cost estimate per call = usage × the price in the route params (prices checked and dated in S04/S05).
- Per-user technical limits always apply, separate from entitlements (KB 12 §4, KB 14 §6): `429 ai.limit_reached`.
- Daily cost and latency by capability, provider and active user are dashboard metrics (S44).
- Savings by design (KB 14 §6): shared exercise pool, TTS cache, nightly batches, automatic grading first, catalog content generated once.

## 8. Tests

| What | How |
| --- | --- |
| `render-prompt`, limits, cost estimate | Unit tests |
| Gateway pipeline (retry, fallback, logging, limits) | Use-case style tests with a scripted fake adapter |
| Adapters | A thin test per operation against recorded provider responses; live calls only in spikes or on demand |
| Prompt + provider quality | The golden-set runner, never in CI |
