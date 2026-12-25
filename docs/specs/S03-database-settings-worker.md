# S03 — Database, settings and worker

| Field | Value |
| --- | --- |
| Status | Done |
| Milestone | M0 — Foundation ([roadmap](../context/project/roadmap.md)) |
| Areas | db · api |
| Branch | `spec/s03-database-settings-worker` |
| Depends on | S02 |
| Product (KB) | KB README "Todos los números… son valores iniciales configurables" |
| Read first | [`backend/data.md`](../context/backend/data.md), [`backend/jobs.md`](../context/backend/jobs.md), [`engineering/testing.md`](../context/engineering/testing.md) |

## Goal

`packages/db` connects to the Neon `dev` branch with pgvector; migrations and seeds run through scripts; tests get a real Postgres with PGlite; `app_settings` and the typed settings service exist; the worker process starts pg-boss and is ready to register jobs. `/health` checks the database.

## Scope

**In:**

- `packages/db`: `client.ts` (`createDatabase`, `Database`, `DatabaseExecutor`), `drizzle.config.ts`, migrations folder, `scripts/migrate.ts`, `seeds/run-seeds.ts`, `.env.example`. Migrations and seeds share one guard: the only host they accept is the Neon `dev` server, written in code (D-70).
- Extension `vector` enabled by the first migration.
- Table `app_settings` (+ seed of the settings needed so far: the maximum of each rate-limit policy).
- API: `shared/settings/setting-definitions.ts`, `settings.service.ts` (cache 60 s, `shared/clock.ts` as its time source); each rate-limit policy reads its maximum from settings, its window stays in code (D-71).
- `infrastructure/queue/job-queue.ts` (pg-boss: start, stop, send with transaction, work, schedule) and `define-job.ts`; `worker.ts`; empty `jobs.ts`.
- `testing/create-test-database.ts` (PGlite + vector + migrations), `create-test-dependencies.ts`.
- `/health` adds a database check: 200 when the database answers, 503 `server.unavailable` when it does not.
- Root scripts `db:generate`, `db:migrate`, `db:seed`; `pnpm dev` starts api + worker.

**Out (and where it goes):**

- Business tables → the spec that needs each (D-57). Settings admin editor → S43. UUID v7 → S10, the first table with a generated id. Migrating production → S47.

## Product rules

- Every configurable number lives in `app_settings` with its KB source (backend/data.md §6).
- Neon: only the `dev` branch; never production without the user's OK.

## Design

### Data

| Table | Columns |
| --- | --- |
| `app_settings` | key (PK), value jsonb, group, description, updated_by, created_at, updated_at |

Settings seeded now: `rate_limit.<policy>.max` for each policy of security.md §2.

### Jobs

Worker boots with zero jobs; a test job lives only in the job-queue test.

## Decisions

- pg-boss and migrations use `DATABASE_DIRECT_URL`; HTTP uses the pooled `DATABASE_URL` (data.md §3).
- Settings test: a definition without seed or a seed without definition fails.
- The `vector` extension of the PGlite tests comes from `@electric-sql/pglite-pgvector` (dev dependency): current PGlite no longer bundles it.

## Tasks

1. [x] Check versions (drizzle-orm, drizzle-kit, pg, pg-boss, @electric-sql/pglite, @electric-sql/pglite-pgvector) and PGlite + Drizzle migration support; note with date.
2. [x] `packages/db` setup, subpath exports, `client.ts`, drizzle config, migrate script, `.env.example`.
3. [x] First migration: `vector` extension + `app_settings`; read the SQL; apply to Neon `dev` (user provides the URL in `packages/db/.env` and `apps/api/.env`).
4. [x] Dev-server guard for migrations and seeds, with its test; seeds runner; settings seed with KB/security.md citations.
5. [x] API settings service + definitions + test (cache, typed get, definition ↔ seed parity).
6. [x] Job queue + `defineJob` + worker entry + graceful stop; test that a job sent inside a rolled-back transaction never runs.
7. [x] PGlite test helpers; one repository-style test proving migrations apply and `vector` works.
8. [x] `/health` database check; `pnpm dev` runs api + worker (Turborepo).
9. [x] Run everything against Neon `dev`; close-out.

## Acceptance criteria

- [x] AC1 — `pnpm db:migrate` applies to Neon `dev`; `pnpm db:seed` twice leaves the same rows · *verify:* run twice, count rows.
- [x] AC2 — `pnpm db:seed` and `pnpm db:migrate` refuse a non-dev target before connecting · *verify:* run both with a fake production host.
- [x] AC3 — `settings.get` returns typed seeded values and changes after the cache window · *verify:* test.
- [x] AC4 — Tests run on PGlite with migrations and `vector`, no network · *verify:* run offline.
- [x] AC5 — Worker starts, logs ready, stops gracefully on SIGTERM · *verify:* manual run + log for the start; automated test for the stop (Windows has no real SIGTERM).
- [x] AC6 — A job enqueued in a rolled-back transaction is never processed · *verify:* test.
- [x] AC7 — `/health` answers 200 with a reachable database and 503 `server.unavailable` without one · *verify:* curl in both cases.
- [x] AC8 — Rate limits read their maximum from settings · *verify:* change a value in `dev`, observe after cache window.

## Docs to update

- [x] `data-model.md` (`app_settings` confirmed) · `backend/data.md` if commands changed · `backend/http.md` §2 and §6 (`/health`) · AGENTS.md §9 · CHANGELOG.

## Open questions

None. The Neon project exists; the user writes the `dev` URLs in the env files (task 3).

## Follow-ups

- `neon.ts` declares a private bucket `uploads`, created in Neon `production` when the user ran the Neon setup. Media goes to Cloudflare R2 (D-23): keep one of the two before the first upload (S05).
- When a spec sends the first job from the API, `jobQueue` joins `AppDependencies`; today only the worker builds it.

## Close-out

Closed on 2026-12-25. PR: [#3](https://github.com/StevenCardona/unblock/pull/3).

**Versions (npm, checked 2026-12-25):** drizzle-orm 0.45.4 (1.0 is still beta) · drizzle-kit 0.31.11 · pg 8.23.1 · pg-boss 12.43.0 · @electric-sql/pglite 0.6.4 · @electric-sql/pglite-pgvector 0.2.0.

| AC | Evidence |
| --- | --- |
| AC1 | `pnpm db:migrate` and `pnpm db:seed` run repeatedly on Neon `dev`: 1 migration, 7 settings, same `updated_at`; `vector` 0.8.7 |
| AC2 | Both commands with `production.example.com`: exit 1, "Refused: … is not the Neon dev server"; `read-dev-database-url.test.ts` covers `?host=` and checks that the password is not shown |
| AC3 | `settings.service.test.ts`: 600, still 600 at 59.999 s, 50 at 60 s |
| AC4 | 34 API tests pass with every connection outside localhost blocked; `create-test-database.test.ts` compares two vectors |
| AC5 | `pnpm dev`: `{"jobs":0,"msg":"worker ready"}` against Neon `dev`; without a database the built worker exits with 1; `job-queue.test.ts`: the queue stops after the running job finishes |
| AC6 | `job-queue.test.ts`; it fails when the rollback is removed |
| AC7 | curl: 200 with Neon `dev`, 503 `server.unavailable` with an unreachable database; `health.routes.test.ts` |
| AC8 | `rate_limit.default.max` changed to 777 in `dev`: the `RateLimit-Policy` header went from 1200 to 777 after 59 s; value restored |

Lint, typecheck, 56 tests and build pass locally; `pnpm audit` reports one moderate advisory (an old esbuild inside `drizzle-kit`, development only) and nothing high or critical. [CI](https://github.com/StevenCardona/unblock/actions/runs/51862104178) green.

**Deviations:**

- `define-job.ts` lives in `shared/`: job files are HTTP-layer files and may not import `infrastructure/`.
- Found on the way: the errors of Drizzle and Postgres carry the values of the query, so they would have put personal data in the logs. `serialize-error.ts` keeps the query text and the codes only; `request-logger.test.ts` checks it.
- The first migration adds `CREATE EXTENSION vector` by hand: `drizzle-kit` does not generate extensions.
