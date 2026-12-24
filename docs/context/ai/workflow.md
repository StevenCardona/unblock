# AI — workflow

Recipes for AI work. How it is built: [`gateway.md`](gateway.md). Product rules: [`../knowledge-base/14-ia.md`](../knowledge-base/14-ia.md).

---

## Adding a capability

1. Confirm it exists in KB 14 §2 (if not, it is a product decision: ask).
2. `apps/api/src/ai/capabilities/<name>/<name>.capability.ts`: input and output Zod schemas, operation, prompt key. Register it in `capability-registry.ts`.
3. First prompt in `packages/db/src/seeds/prompts/<prompt-key>/v1.md` ([`prompts.md`](prompts.md) §6 checklist).
4. Route row in the `ai_routes` seed: provider, model, params (temperature, max output tokens, timeout, price), fallback.
5. Fake output in `adapters/fake/fake.adapter.ts` that satisfies the output schema.
6. Call it from a use case with `ai.run('<name>', input, context)`; handle `ai.unavailable` and `ai.limit_reached`.
7. If it grades: golden-set cases in `golden-set/cases/<capability>/` and a first run recorded in the spec close-out ([`evaluation.md`](evaluation.md)).

## Adding a provider (adapter)

1. `adapters/<provider>/<provider>.adapter.ts` implementing only the operations the provider supports; return usage for cost.
2. Key in `env.ts` and `apps/api/.env.example` (no value); register it in `adapter-registry.ts`.
3. Recorded-response tests per operation.
4. Check and write down, with the date: free-tier limits, prices, data-use terms (KB 13 §4). Update KB 14 if a fact changed.
5. Run the golden set before pointing any route to it.

## Adding an exercise type

[`exercise-types.md`](exercise-types.md) §5.

## Changing a prompt

New version (never edit an active one) → golden set → activate only within the thresholds of [`evaluation.md`](evaluation.md) §3 → note the result.

## Changing the provider of a capability

[`evaluation.md`](evaluation.md) §5. No deploy needed.

## Checklist for any AI change

- [ ] Goes through `ai.run`; no provider SDK outside `adapters/`
- [ ] Input and output schemas; scores clamped and rounded; output rendered as text
- [ ] Learner text delimited and declared as data; minimal personal data; nothing from another user
- [ ] Model, params and prices in `ai_routes`, not in code; limits from settings
- [ ] Fake adapter updated; golden set run if it grades
- [ ] Every limit or price written with the date it was checked
