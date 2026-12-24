# Backend — overview

`apps/api` (Express HTTP process + worker process), `packages/db` (Drizzle schema, migrations, seeds) and `packages/contracts` (Zod shapes shared with the frontends). **The API decides:** every rule, every AI call and every write happens here (D-03). Status: planned, built from S02.

## 1. Read order

| File | Owns |
| --- | --- |
| This file | What the backend is, the stack and why each piece was chosen |
| [`architecture.md`](architecture.md) | Layers, folder structure, dependencies, use case and repository shape |
| [`http.md`](http.md) | Express app, middleware order, `defineRoute`, validation, errors, OpenAPI, API conventions |
| [`api-access.md`](api-access.md) | Who may call what: access levels, prerequisites, entitlements, rate policies per endpoint group |
| [`modules.md`](modules.md) | The 16 modules: what each owns, its route prefix, its jobs and which spec builds it |
| [`data.md`](data.md) | `packages/db`, repositories, transactions, migrations, seeds, settings |
| [`auth.md`](auth.md) | Better Auth on Express, sessions, second factor, roles, test sessions |
| [`jobs.md`](jobs.md) | Worker, pg-boss, job definitions, schedules |
| [`integrations.md`](integrations.md) | R2 storage, email, web push, logging, Sentry, configuration, time |
| [`workflow.md`](workflow.md) | Step-by-step recipes and the backend checklist |

Also: AI Gateway [`../ai/`](../ai/README.md) · code rules [`../engineering/`](../engineering/README.md) · tables [`../data-model.md`](../data-model.md) · security [`../security.md`](../security.md).

## 2. Principles

- **The API decides; the frontends show.** Levels, mastery, scores, XP, gems, streaks, unlocks, plans and entitlements are computed only here.
- **Layers inside modules.** Each business context is a folder with the same layers in the same places; a reader follows a request from route to SQL in minutes.
- **Contracts first.** Every request and response is a Zod schema in `packages/contracts`; the API validates input *and* output with it, generates OpenAPI from it, and the frontends import the same types.
- **Closed by default.** A route without an explicit access level does not compile; public routes are a short allow-list.
- **Explicit over magic.** Dependencies passed by hand, transactions visible in the use case, no DI container, no decorators, no event bus.

## 3. Stack — what and why

| Concern | Choice | Why | Rejected (and why) |
| --- | --- | --- | --- |
| Runtime | Node.js active LTS, TypeScript strict, ESM | One language across the repo (D-01) | Bun/Deno (smaller ecosystem for Better Auth, pg-boss, Sentry; hosting support varies) |
| HTTP framework | **Express 5** | The user's choice (D-44); the most known Node framework — any developer reads it; Express 5 forwards rejected promises to the error handler, so async routes need no wrappers; huge middleware ecosystem; first-class Better Auth integration | **Fastify** (faster and schema-first, but the user chose Express; our typed route helper gives the schema-first part). **NestJS** (decorators, DI container and modules contradict the golden rule). **Hono** (great for edge; less mature Node middleware ecosystem) |
| Validation | **Zod 4** schemas from `packages/contracts`, applied by `defineRoute` | One schema for validation, types, OpenAPI and frontend forms | express-validator, Joi (types not inferred, not shareable with the frontends) |
| API docs | `@asteasolutions/zod-to-openapi` (Zod 4 support) + Scalar UI at `/docs` (development) | Docs generated from the same schemas: they cannot drift | Hand-written reference (went stale in sister projects); swagger-jsdoc (comments drift) |
| Security headers | `helmet` | Standard, maintained, sane defaults | Hand-set headers |
| Rate limits | `express-rate-limit` (memory store; shared store if the host runs >1 instance — decided in S47) | Standard for Express; policies per route group | A gateway product (not needed at this scale) |
| Auth | **Better Auth** mounted with `toNodeHandler` | Free, users in our DB, Google + email OTP + TOTP + admin roles (D-05) | Clerk (pays for MFA/SMS, users outside our DB), Passport (we would build sessions, 2FA and flows ourselves) |
| Database | Neon Postgres + pgvector, **Drizzle ORM** (`pg` driver) | Typed SQL-like queries, migrations as reviewable SQL, no heavy runtime (D-04) | Prisma (generated client, heavier, raw SQL for pgvector), Kysely (no schema/migrations story we want), raw SQL (no types) |
| Jobs | **pg-boss** in a worker process, same database | No extra service to run or pay for; transactional enqueue with the business write (D-22) | BullMQ + Redis (one more service; revisit if throughput demands it) |
| Logs | `pino` + `pino-http` with redaction | Fast JSON logs, request ids, redaction of secrets and personal data | winston/morgan (slower, two tools) |
| Errors | `@sentry/node` | Same tool in every app (D-25) | — |
| Storage | Cloudflare R2 via `@aws-sdk/client-s3` + presigner | Cheap egress, S3 API, presigned direct uploads (D-23) | Uploading through the API (memory, bandwidth, timeouts) |
| Email / push | Resend · `web-push` (VAPID) | Simple APIs; push without a vendor | — |
| SRS | `ts-fsrs` | Maintained FSRS implementation (KB 07) | Writing our own scheduler |
| Build / dev | `tsdown` (bundles workspace packages) · `tsx watch` | Fast, zero-config TypeScript for Node | `tsc` emit (slow, path rewriting), ts-node (slow) |
| Tests | Vitest · PGlite · supertest | Real SQL without Docker or secrets ([`../engineering/testing.md`](../engineering/testing.md)) | Mocks of repositories (miss SQL bugs) |

Exact versions: the latest stable when the spec that adds each package starts, written in that spec's close-out.

## 4. Processes

| Process | Entry | Does |
| --- | --- | --- |
| `api` | `src/main.ts` | Express app on port 5446: auth, every `/api/*` route, `/health`, `/docs` (dev) |
| `worker` | `src/worker.ts` | pg-boss: every job and cron of [`jobs.md`](jobs.md). Same code and dependencies as `api`, no HTTP |

Both start with `pnpm dev`; in production they are two long-running services from one build ([`../delivery/deployment.md`](../delivery/deployment.md)).
