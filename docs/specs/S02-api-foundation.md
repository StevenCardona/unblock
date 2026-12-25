# S02 — API foundation

| Field | Value |
| --- | --- |
| Status | Done |
| Milestone | M0 — Foundation ([roadmap](../context/project/roadmap.md)) |
| Areas | api · contracts |
| Branch | `spec/s02-api-foundation` |
| Depends on | S01 |
| Product (KB) | — (technical); security baseline in [`security.md`](../context/security.md) |
| Read first | [`backend/README.md`](../context/backend/README.md), [`backend/architecture.md`](../context/backend/architecture.md), [`backend/http.md`](../context/backend/http.md), [`backend/integrations.md`](../context/backend/integrations.md) §4–§7 |

## Goal

`apps/api` runs on port 5446 as an Express 5 app with every cross-cutting piece in place: validated env, structured logs with redaction, one error shape, `defineRoute` with access levels and OpenAPI registration, Scalar docs, helmet, rate limits, `/health` and graceful shutdown. No business module yet: the next specs only add modules.

## Scope

**In:**

- `apps/api` package: `main.ts`, `app.ts`, `env.ts`, `dependencies.ts` (logger + clock for now), `openapi.ts`.
- `shared/http/`: `define-route.ts`, `access.ts` (`public`, `session`, `admin` — `session`/`admin` resolve to "not available yet → 401/403" until S10 wires Better Auth), `error-handler.ts`, `not-found-handler.ts`, `rate-limit-policies.ts`, `request-id.ts`.
- `shared/errors/app-error.ts` with helpers; `shared/time/clock.ts`; `shared/assert-never.ts`.
- `/health` declared with `defineRoute` (process up + version of `package.json`; database check added in S03), its response in `packages/contracts`; `/openapi.json` and `/docs` in development.
- Graceful shutdown.
- `testing/` helpers for route tests (supertest over `buildApp`).
- ESLint boundaries for `apps/api` layers.
- `apps/api/.env.example`.

**Out (and where it goes):**

- Database, settings service, worker → S03 (rate-limit values are code defaults until settings exist, then move to `app_settings` in S03).
- Better Auth, real sessions, `WEB_ORIGIN` and `ADMIN_ORIGIN` → S10.
- Sentry → S47 (D-68).

## Product rules

- Rate-limit policies and defaults of [`security.md`](../context/security.md) §2; JSON body limit 256 KB.
- Never log personal data; redaction on cookies, authorization headers, bodies (AGENTS.md §7).

## Design

### API

| Method + path | Access | Rate | Does |
| --- | --- | --- | --- |
| `GET /health` | public | none | `{ status: 'ok', version }` |
| `GET /openapi.json` | public (dev only) | none | Generated OpenAPI 3.1 |
| `GET /docs` | public (dev only) | none | Scalar UI |

A test-only route registered in route tests (not in the app) proves `defineRoute`: validation 400, response parsing, access 401, problem shape, rate limit 429.

### Data

None.

## Decisions

- `default` policy: 1,200 requests / 60 s per IP (the user's OK, 2026-12-25).
- `/docs` alone relaxes the helmet CSP, because Scalar loads its script from a CDN; the route does not exist in production.
- `defineRoute` signature and behaviour exactly as [`backend/http.md`](../context/backend/http.md) §3 (D-45, D-69). Response parsing always on (also in production) so internal fields never leak.
- Build with `tsdown`, dev with `tsx watch`; verify both handle the workspace `@unblock/contracts` TypeScript source.

## Tasks

1. [x] Check versions (Express 5, helmet, express-rate-limit, pino, pino-http, zod-to-openapi with Zod 4, Scalar Express, tsdown, tsx, supertest); note with date.
2. [x] Package setup: `package.json` scripts (`dev`, `build`, `start`, `test`, `lint`, `typecheck`), tsconfig, vitest config, tsdown config.
3. [x] `env.ts` with Zod: `NODE_ENV`, `API_PORT`, `TRUST_PROXY_HOPS`; exit naming the invalid key.
4. [x] Logger (pino with redaction) + `request-id` + `pino-http`.
5. [x] `AppError` + helpers; error codes union from contracts; `error-handler` and `not-found-handler`.
6. [x] `define-route.ts` + `access.ts` + `rate-limit-policies.ts` + `openapi.ts` (registry, document generation).
7. [x] `app.ts` middleware order of http.md §2 (auth mount placeholder documented for S10); `/health`; `/docs` + `/openapi.json` in development.
8. [x] `main.ts`: env → dependencies → app → listen → graceful shutdown (SIGTERM/SIGINT, 503 on open connections while draining).
9. [x] Tests: `define-route` (400 with field paths, 401 on `session` access, response stripping, 429), error handler (500 hides details), `/health`.
10. [x] ESLint boundaries for api layers; `no-console`; restricted imports.
11. [x] Run it, open `/docs`, send a few requests; write the close-out.

## Acceptance criteria

- [x] AC1 — `pnpm --filter @unblock/api dev` serves `GET /health` → 200 · *verify:* curl.
- [x] AC2 — Missing or invalid env key stops the process with the key name and without its value · *verify:* run with a bad `API_PORT`.
- [x] AC3 — Invalid input → 400 `request.invalid` with field paths; malformed JSON → 400 `request.invalid`; body over 256 KB → 413 `request.too_large`; unknown route → 404 `route.not_found`; thrown unknown error → 500 `server.unexpected` with no stack · *verify:* route tests.
- [x] AC4 — Response fields not in the schema are stripped · *verify:* test.
- [x] AC5 — Security headers present (helmet) and `x-powered-by` absent · *verify:* `curl -I`.
- [x] AC6 — A policy limit returns 429 `request.rate_limited` with `Retry-After` · *verify:* test.
- [x] AC7 — `/docs` shows the registered routes in development and is absent with `NODE_ENV=production` · *verify:* browser + run in production mode.
- [x] AC8 — Shutdown during a slow request lets it finish; new requests on connections already open get 503 and new connections are refused · *verify:* automated test with a real server (Windows does not deliver SIGTERM).
- [x] AC9 — Logs are JSON with request id and contain no cookie or body · *verify:* log sample in close-out.
- [x] AC10 — Lint (boundaries included), typecheck, tests and build green in CI.

## Docs to update

- [x] `backend/http.md` if any detail changed · AGENTS.md §9 and README (`pnpm dev`) · `security.md` §2 `default` policy value · CHANGELOG.

## Open questions

Resolved 2026-12-25 with the user: value of the `default` policy, full paths and access before rate limit (D-69), Sentry in S47 (D-68), relaxed CSP only on `/docs`, `/health` through `defineRoute`.

## Follow-ups

## Close-out

Closed on 2026-12-25. PR: [#2](https://github.com/StevenCardona/unblock/pull/2).

**Versions (npm, checked 2026-12-25):** Express 5.3.0 · helmet 9.0.0 · express-rate-limit 8.7.6 · pino 10.4.0 · pino-http 11.0.0 · @asteasolutions/zod-to-openapi 9.3.0 · @scalar/express-api-reference 0.10.51 · tsdown 0.23.12 · tsx 4.23.16 · supertest 7.3.2 · eslint-import-resolver-typescript 4.4.6.

| AC | Evidence |
| --- | --- |
| AC1 | `pnpm --filter @unblock/api dev`, then curl: 200 `{"status":"ok","version":"0.0.0"}` |
| AC2 | `API_PORT=secretvalue`: exit 1 with "Missing or invalid environment variables: API_PORT"; `env.test.ts` checks that the value is not shown |
| AC3 | `define-route.test.ts` and `error-handler.test.ts`: field paths, malformed JSON, 413, 500 without detail; `app.test.ts`: 404 |
| AC4 | `define-route.test.ts`: an undeclared field is removed; a body that breaks the contract gives 500 |
| AC5 | curl on `/health`: helmet headers present, no `x-powered-by`; also in `app.test.ts` |
| AC6 | `define-route.test.ts`: 429 `request.rate_limited` with `Retry-After` |
| AC7 | Browser: `/docs` lists `GET /health`. Production build: `/docs` and `/openapi.json` give 404 |
| AC8 | `graceful-shutdown.test.ts` with a real server: the slow request finishes, 503 on its connection, ECONNREFUSED for a new one, forced close after the timeout |
| AC9 | `{"level":30,"requestId":"73bb4d63-…","method":"GET","route":"/health","status":200,"durationMs":1,"msg":"request completed"}`; `request-logger.test.ts` checks that no URL, cookie, header or body is logged |
| AC10 | Lint, typecheck, 40 tests, build and audit pass locally; 8 temporary violations of the layer rules were all reported; [CI](https://github.com/StevenCardona/unblock/actions/runs/51857640097) green |

**Deviations:**

- `AppError` helpers only for codes that exist: `conflict`, `prerequisiteMissing` and `entitlementRequired` arrive with the first spec that needs each one. `clock.ts` too.
- `access.admin` answers 401 until S10, like `access.session`: nobody can have a session yet.
- Route rate limits count per IP until S10 knows the user (added to its tasks).
- Framing is denied (`frame-ancestors 'none'`), as security.md asks; helmet allows the same origin by default.
- The install script of `esbuild` (used by `tsx`) is not allowed to run; it works without it.
