# Testing

What every spec tests, with which tool, and where the tests live. Goal: confidence to change a large codebase without fear, with tests that need **no secrets and no external services** so CI runs them on every PR.

---

## 1. Test kinds

| Kind | Tests | Tool | Lives |
| --- | --- | --- | --- |
| Unit | Pure rules (backend `rules/`), utils, schemas, stores, render-prompt, score combination | Vitest | Next to the file (`*.test.ts`) |
| Use case | A use case against a **real Postgres** with migrations applied, fakes for AI, storage, queue, email, push and a fixed clock | Vitest + PGlite | Next to the use case |
| Route | HTTP contract of an endpoint: access, validation, foreign id, happy path | Vitest + supertest over `buildApp(testDependencies)` | Next to the routes file |
| Job | The handler with a test payload, asserting what its use case wrote | Vitest + PGlite | Next to the job |
| Component | Components with real logic (answer cards, recorder states, feedback, forms) | Vitest + Testing Library (jsdom), with `testing/renderScreen.tsx` in the web | Next to the component |
| Hook | Hooks with logic beyond one query | Vitest + Testing Library `renderHook` | Next to the hook |
| End to end | Critical user flows across web + API | Playwright | `apps/web/e2e/` (`apps/admin/e2e/` from the admin specs) |
| AI quality | Prompt + provider against human scores | Golden-set runner (`pnpm --filter @unblock/api ai:evaluate`) | `apps/api/src/ai/golden-set/` — **never in CI** |

## 2. Why these tools

- **Vitest:** fast, ESM and TypeScript native, same runner for API and frontends.
- **PGlite** (Postgres compiled to WASM, in process, with the `vector` extension): real SQL, real constraints and real migrations without Docker or a Neon branch; each test file gets a fresh database (a few seconds to start: create it once per file). Rejected: mocking repositories (tests would not catch SQL bugs), Testcontainers (needs Docker on every machine and in CI), a shared Neon test branch (secrets in CI, slow, shared state).
- **supertest:** the standard way to call an Express app in process without opening a port.
- **Playwright:** cross-browser, reliable auto-waiting, traces; also used by agents to check screens (`playwright-cli` skill).
- **Fake AI adapter:** deterministic outputs that satisfy every capability schema, so grading flows are testable and e2e runs without keys ([`../ai/gateway.md`](../ai/gateway.md) §6).

## 3. What every spec must test

| When the spec adds… | Required tests |
| --- | --- |
| A business rule | Table-driven unit test using the KB examples, citing the section |
| A use case | Happy path + every `AppError` it can throw + transaction rollback when a step fails |
| A route that reads or writes a user resource | **401** without session · **400** invalid input · **404 with another user's id** · happy path ([`../security.md`](../security.md) §6) |
| An admin route | **403** for a role that must not access it · audit row written |
| A route gated by an entitlement | **403 `entitlement.required`** when the plan lacks it ([`../backend/api-access.md`](../backend/api-access.md)) |
| A job | Idempotency: running it twice changes nothing more |
| A screen | Logic tests for its hooks/components with logic; a Playwright flow if it is part of a critical flow (§4) |
| A public page | Metadata test (title, description, canonical, alternates) via the route's `generateMetadata` ([`../frontend/seo.md`](../frontend/seo.md) §8) |
| A message key | Covered by the es/en parity test |

## 4. Critical flows (Playwright)

Added by the spec that makes the flow exist; never removed. `pnpm --filter @unblock/web e2e` builds and starts its own API (port 5456, `AI_FAKE=true`, console email) and web (port 3802), so the apps of `pnpm dev` stay as they are. Locally it uses the database of `apps/api/.env` (Neon `dev`, where it leaves an `e2e-…@example.com` account); in CI, a throwaway Postgres.

| # | Flow | Added in |
| --- | --- | --- |
| 1 | Welcome → sign-up with email → code → onboarding → explore map | S15 |
| 2 | Placement test → results → first stage unlocked | S21 |
| 3 | Stage → exercises → feedback → results → map progress | S23 |
| 4 | Review session from the daily plan | S25 |
| 5 | Admin sign-in with TOTP → edit a world → audit entry | S40 |

## 5. Rules

- Test names describe behaviour in English: `it('promotes the sublevel when mastery reaches the threshold')`.
- Arrange–act–assert, separated by a blank line. One behaviour per test.
- Test data through small builders (`testing/test-users.ts`, `testing/build-stage.ts`), never copied JSON blobs.
- No snapshot tests of large trees (they get approved without reading). Small inline snapshots of a value are fine.
- No sleeps: fixed clock in the backend, Playwright auto-waits in the browser.
- No coverage percentage target: the table of §3 is the target. Coverage reports are available (`pnpm test --coverage`) to find untested branches.
- Golden sets, rule fixtures and e2e checks live in the repo, never only in the scratchpad.
