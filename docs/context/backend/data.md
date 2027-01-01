# Backend — data

`packages/db`, how repositories and transactions work, migrations, seeds and settings. Tables and columns: [`../data-model.md`](../data-model.md).

---

## 1. `packages/db`

```text
packages/db/
  package.json  drizzle.config.ts  tsconfig.json  .env.example
  migrations/                       generated SQL + meta; never edited once merged into dev
  src/
    client.ts                       createDatabase(url, onIdleConnectionError) · Database · DatabaseExecutor (database or transaction)
    migrations-folder.ts            path of migrations/, for the migrate script and the test database
    schema/
      <module>/<table>.ts           one table (+ its enums and inferred types) per file
                                    e.g. schema/exercises/attempts.ts → attempts, Attempt, NewAttempt
      auth/                         Better Auth tables (generated with its CLI, then owned here)
    seeds/
      run-seeds.ts                  pnpm db:seed — refuses to run unless the target is the dev branch
      <area>/<seed>.ts              typed seed data, each value citing its KB section
      prompts/<prompt-key>/v1.md    first version of every AI prompt (reviewable in PRs)
    scripts/                        migrate.ts · run-on-dev-database.ts · read-dev-database-url.ts (the guard, D-70)
```

- Exports by subpath, no barrels: `@unblock/db/client`, `@unblock/db/schema/exercises/attempts`.
- Repositories use the **query builder** (`select … from … where`). Drizzle relational queries are not used, so no aggregated schema object is needed and every join is visible.
- `packages/db/.env` holds only the URLs that migrations and seeds need (`DATABASE_DIRECT_URL`); the API has its own `.env` ([`integrations.md`](integrations.md) §6).

## 2. Table conventions

- snake_case, plural; `id uuid` primary key generated as **UUID v7** in the app (time-ordered: good index locality, sortable); `created_at`, `updated_at timestamptz` (UTC).
- User-owned tables have `user_id` with a foreign key and an index; queries always filter by it.
- Enums as Postgres enums generated from the same Zod enum list in `packages/contracts` (one source of values).
- Money (future) in integer minor units; scores, XP and gems as integers.
- Soft delete only where the KB needs history (`archived_at`); otherwise rows are deleted.
- pgvector `vector(n)` columns with an HNSW index for memories; `n` fixed by the embedding model chosen in S26 (changing it = re-embed).

## 3. Connections

| Use | URL | Why |
| --- | --- | --- |
| API HTTP requests | `DATABASE_URL` (Neon **pooled**, `-pooler` host) | Many short connections through PgBouncer |
| Worker (pg-boss), migrations, seeds | `DATABASE_DIRECT_URL` (Neon direct) | pg-boss uses `LISTEN`/advisory locks and migrations use DDL: both need a direct session |
| Tests | PGlite in process | Real Postgres, no network ([`../engineering/testing.md`](../engineering/testing.md)) |

Neon: work only on the `dev` branch; never write to production without the user's OK. The first query after idle can be slow (cold start).

## 4. Transactions

- `DatabaseExecutor` = the database or a transaction; repositories accept either, so the same repository works inside and outside a transaction.
- **One transaction per use case that writes**, opened by the use case. A called use case receives the `tx` and does not open its own.
- Jobs are enqueued with the same `tx` (`jobQueue.send(job, payload, tx)`): if the business write rolls back, the job never exists.
- No transaction spans an AI call or another network call: call first, write after (or write state `pending`, call in a job, write result).

## 5. Migrations

1. Edit or add a table file in `packages/db/src/schema/<module>/<table>.ts`.
2. `pnpm db:generate --name <spec-id>-<slug>` → **read the generated SQL** (renames, defaults, data loss). Extensions are added to it by hand.
3. `pnpm db:migrate` applies to the Neon `dev` branch (direct URL) and refuses any other host except `localhost`, like the seeds (§7).
4. Update [`../data-model.md`](../data-model.md) in the same PR.
5. Never edit a migration already merged into `dev`; write a new one.
6. **Backward compatible:** add first, remove later (expand → migrate data → contract), so the previous API version keeps working during a deploy and a rollback is safe.

Each spec creates **only the tables it needs** (no "all tables up front"): schema grows with the features, and each migration is small enough to review.

## 6. Settings (configurable numbers)

- Every configurable number of the KB lives in `app_settings` (key → JSON value). `apps/api/src/shared/settings/setting-definitions.ts` declares each key with its Zod schema; `settings.get('progression.stage_pass_score')` returns the typed value, cached 60 s.
- Initial values are seeded with the KB section they come from. A test fails if a definition has no seed or a seed has no definition.
- The admin edits values (audited, S43); code never hard-codes them; rules receive them as parameters.

## 7. Seeds

- Typed data in `packages/db/src/seeds/<area>/`, each value citing its KB section (`// KB 09 §2`).
- Upserts by stable key (`world_key`, `question_key`, `template_code`): running them twice changes nothing.
- `pnpm db:seed` refuses to run against anything but the Neon `dev` server, written in code (D-70), and `localhost`, where CI has its throwaway database (D-90).
- Content that editors will own later (worlds, concepts, templates) is seeded once and then edited in the admin; the seed never overwrites an edited row (`updated_by` set).
