# S03 — Database, settings and worker

| Field | Value |
| --- | --- |
| Status | In progress |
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

1. [ ] Check versions (drizzle-orm, drizzle-kit, pg, pg-boss, @electric-sql/pglite, @electric-sql/pglite-pgvector) and PGlite + Drizzle migration support; note with date.
2. [ ] `packages/db` setup, subpath exports, `client.ts`, drizzle config, migrate script, `.env.example`.
3. [ ] First migration: `vector` extension + `app_settings`; read the SQL; apply to Neon `dev` (user provides the URL in `packages/db/.env` and `apps/api/.env`).
4. [ ] Dev-server guard for migrations and seeds, with its test; seeds runner; settings seed with KB/security.md citations.
5. [ ] API settings service + definitions + test (cache, typed get, definition ↔ seed parity).
6. [ ] Job queue + `defineJob` + worker entry + graceful stop; test that a job sent inside a rolled-back transaction never runs.
7. [ ] PGlite test helpers; one repository-style test proving migrations apply and `vector` works.
8. [ ] `/health` database check; `pnpm dev` runs api + worker (Turborepo).
9. [ ] Run everything against Neon `dev`; close-out.

## Acceptance criteria

- [ ] AC1 — `pnpm db:migrate` applies to Neon `dev`; `pnpm db:seed` twice leaves the same rows · *verify:* run twice, count rows.
- [ ] AC2 — `pnpm db:seed` and `pnpm db:migrate` refuse a non-dev target before connecting · *verify:* run both with a fake production host.
- [ ] AC3 — `settings.get` returns typed seeded values and changes after the cache window · *verify:* test.
- [ ] AC4 — Tests run on PGlite with migrations and `vector`, no network · *verify:* run offline.
- [ ] AC5 — Worker starts, logs ready, stops gracefully on SIGTERM · *verify:* manual run + log for the start; automated test for the stop (Windows has no real SIGTERM).
- [ ] AC6 — A job enqueued in a rolled-back transaction is never processed · *verify:* test.
- [ ] AC7 — `/health` answers 200 with a reachable database and 503 `server.unavailable` without one · *verify:* curl in both cases.
- [ ] AC8 — Rate limits read their maximum from settings · *verify:* change a value in `dev`, observe after cache window.

## Docs to update

- [ ] `data-model.md` (`app_settings` confirmed) · `backend/data.md` if commands changed · `backend/http.md` §2 and §6 (`/health`) · AGENTS.md §9 · CHANGELOG.

## Open questions

None. The Neon project exists; the user writes the `dev` URLs in the env files (task 3).

## Follow-ups

## Close-out
