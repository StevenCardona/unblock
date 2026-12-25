# AI — evaluation, golden sets and spikes

How we know an AI capability is good enough, and how a provider or prompt changes safely. Product rules: KB 14 §5.

---

## 1. Golden sets

- Per evaluation capability and template: answers with a **human score** (team-made, or anonymised from learners who opted in). Target: 50 per production type (KB 14 §5).
- Team-made cases live in `apps/api/src/ai/golden-set/cases/<capability>/<template>.json` (no personal data) and are imported into `golden_cases` in S42; opt-in learner cases live only in the database.
- Audio cases (speaking, pronunciation) are recordings made by the team with consent, stored in the dev bucket and referenced by key; never real learner audio in the repo.

## 2. The runner

```bash
pnpm --filter @unblock/api ai:evaluate -- --capability answer.evaluate --template WRITE_TASK --provider gemini --model <model> [--prompt-version 3]
```

Prints per template: mean absolute error vs humans, max error, invalid-output rate, latency p50/p95, estimated cost per 1 000 calls. From S42 it also writes a row to `ai_evaluations`. Uses real keys from `apps/api/.env`; **never runs in CI**.

## 3. Approval thresholds (initial; in `app_settings` from S42)

A provider, model or prompt change for a grading capability is approved when:

- mean absolute error vs humans **≤ 8 points**, and
- **no more than 2 points worse** than the current route (KB 14 §5), and
- invalid-output rate after retries ≤ 1% `[S04 proposes]`.

Generation capabilities are reviewed by sampling: a human checks N generated exercises per template for level fit, correctness and safety `[S04 sets N]`.

## 4. Spikes

Before building around a provider, measure (S04 text, S05 speech):

| Measure | How |
| --- | --- |
| Quality | Golden-set MAE (grading) or sampled review (generation) |
| Latency | p50 / p95 over ≥ 30 calls with realistic inputs |
| Real free limits | From the provider console on the day, with the date |
| Cost | Per 1 000 calls / per audio hour at the paid tier, with the date |
| Data use | Whether the API trains on sent data; retention; region (KB 13 §4) |
| Formats | Audio formats accepted directly (speech) |

Spike scripts that will be reused (runner, cases) go in the repo; throwaway scripts in the scratchpad. Results go to the spec close-out and to KB 14 (closes P-4).

## 5. Changing a provider or prompt

Golden set with the candidate → compare with the current route → switch the route in the admin (audited) → watch `ai_calls` (errors, latency, cost) for a few days. No deploy needed.

## 6. Ongoing quality signals

- 👍/👎 ratings per exercise with optional reason (KB 05 §3) → admin review queue (S42).
- `ai_calls` invalid-output and fallback rates per capability (dashboard, S44).
- Learners' disputes are out of scope for the MVP.
