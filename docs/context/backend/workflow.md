# Backend — workflow

Step-by-step recipes for the API and the packages. Process (branches, Definition of Done): [`../../../AGENTS.md`](../../../AGENTS.md). Where things go: [`architecture.md`](architecture.md).

---

## Running it

```bash
pnpm install
pnpm dev                                  # api :5446 + worker, web :3002, admin :3003
pnpm --filter @unblock/api dev            # only the API and the worker
```

Needs `apps/api/.env` (copy `.env.example`; values from the user, never printed). Local services: [`../delivery/deployment.md`](../delivery/deployment.md) §2.

## Adding an endpoint

1. **Access row** — fill or update the group's row in [`api-access.md`](api-access.md) §5 (access, prerequisites, entitlement, rate policy).
2. **Contract** — schemas in `packages/contracts/src/<module>/<resource>.ts` (params, query, body, response). New error codes in `<module>/errors.ts`.
3. **Repository** — queries in `modules/<module>/repositories/<aggregate>.repository.ts`; every user-owned query takes `userId`.
4. **Rules** — any calculation as a pure function in `rules/` with its table test, citing the KB section.
5. **Use case** — `use-cases/<verb-noun>/<verb-noun>.use-case.ts` + test (PGlite). Reads settings, checks prerequisites and entitlements, opens the transaction if it writes, returns the contract type.
6. **Route** — `defineRoute` in `<module>.routes.ts` (or `.admin-routes.ts`): `access`, `rateLimit`, `request`, `responses`, the handler in steps.
7. **Route test** — one test per gate the route uses (401, 400, 404 foreign id, 409 prerequisite, 403 entitlement/role) + happy path.
8. **Check** — run the API, try it in Scalar (`/docs`) or with a script; `pnpm lint`, `pnpm typecheck` and `pnpm test` green.

## Adding a module

1. `apps/api/src/modules/<module>/` with only the folders it needs.
2. `packages/contracts/src/<module>/` for its shapes and error codes; add its codes to `common/error-code.ts`.
3. Mount its routers in `app.ts`; register its jobs in `jobs.ts`.
4. If the flow is not obvious, a short `README.md` in the module.
5. Add its row to [`modules.md`](modules.md).

## Changing the database

Follow [`data.md`](data.md) §5: edit the table file → `pnpm db:generate --name <spec-id>-<slug>` → read the SQL → `pnpm db:migrate` (dev branch) → update `data-model.md`.

## Adding a configurable number

1. Key and Zod schema in `shared/settings/setting-definitions.ts` (`group.key`, snake_case).
2. Initial value in the settings seed with its KB section.
3. Read it with `settings.get(...)` in the use case; pass it to rules as a parameter.

## Adding a job

1. `modules/<module>/jobs/<name>.job.ts` with `defineJob` ([`jobs.md`](jobs.md) §2).
2. Add it to `src/jobs.ts` and to the jobs table in [`jobs.md`](jobs.md).
3. Send it from the use case with `jobQueue.send(job, payload, tx)`.
4. Make it idempotent; test it twice.

## Adding seed data

Typed data in `packages/db/src/seeds/<area>/`, each value citing its KB section; `pnpm db:seed` (dev only). Upserts by stable key.

## Practical tips

- Neon: the app uses the **pooled** URL; migrations and pg-boss use the **direct** one. The first query after idle can be slow.
- Local OTP codes: with `EMAIL_TRANSPORT=console` the API prints sign-in codes in its log.
- Without AI keys: `AI_FAKE=true` ([`../ai/gateway.md`](../ai/gateway.md) §6).
- Windows + curl: send JSON with accents from a UTF-8 file (`--data-binary @body.json`).
- Scripts that call the API read credentials from `.env`; throwaway scripts go in the scratchpad, reusable checks in the repo.
- Skills to use without being asked: `node`, `api-and-interface-design`, `neon-postgres`, `neon-drizzle`, `better-auth-*`, `vitest` ([`../tooling.md`](../tooling.md)).

## Backend checklist (before closing a spec)

- [ ] Layers respected (ESLint boundaries green); no I/O in rules; cross-module writes only through use cases
- [ ] Every route declared with `defineRoute`: access, rate policy, request and response schemas; Scalar shows it
- [ ] [`api-access.md`](api-access.md) rows match the code; one test per gate
- [ ] Every user query filtered by `userId`; foreign id → 404 tested
- [ ] Numbers, limits, texts and states match the KB; configurable numbers in settings
- [ ] New tables in `data-model.md`; jobs in `jobs.md`; decisions in `decisions.md`
- [ ] [`../security.md`](../security.md) §6 checklist
