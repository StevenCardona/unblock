# Environments and deployment

Where Unblock runs. Decision D-39: **for now everything runs locally**; the production host is chosen in S47 with the requirements of §5. Security of secrets: [`../security.md`](../security.md) §3.

---

## 1. Environments

| Environment | Runs | Data | When |
| --- | --- | --- | --- |
| Local | api, worker, web, admin on the developer's machine | Neon branch `dev`, R2 dev bucket | From S01 |
| CI | Tests and e2e on GitHub Actions | PGlite and a throwaway Postgres container | From S01 (e2e from S15) |
| Production | Host chosen in S47 | Neon branch `production`, R2 production bucket | S47 |

A preview or staging environment is decided in S47. Real learner data never goes to `dev`; seeds run only on `dev`.

## 2. Local

| Process | Port | Started by |
| --- | --- | --- |
| api (HTTP) | 5446 | `pnpm dev` (Turborepo runs all four) |
| worker (pg-boss jobs and crons) | — | `pnpm dev` |
| web | 3002 | `pnpm dev` |
| admin | 3003 | `pnpm dev` |

Ports do not clash with the sister projects (CarLedger 5346/3001, PrepWise 5246/3000, rag-portal 5146/5173).

External services used locally:

| Service | Local setup |
| --- | --- |
| Neon Postgres + pgvector | Branch `dev`; pooled URL for the app, direct URL for migrations and pg-boss |
| Cloudflare R2 | A dev bucket (private) with its own keys |
| Email | `EMAIL_TRANSPORT=console` prints codes in the API log; Resend only to test real delivery |
| AI providers | Free-tier keys, or `AI_FAKE=true` to work without keys |
| Google sign-in | OAuth client with `http://localhost:3002` origins and redirect |
| Web push | VAPID keys; works on `localhost`. A phone needs HTTPS (tunnel or dev HTTPS) — settled in S34 `[S34]` |
| Sentry / PostHog | Disabled locally unless a spec is testing them |

First run: `pnpm install` → copy each `.env.example` next to it (`apps/api`, `packages/db`, `apps/web`, `apps/admin`) → `pnpm db:migrate` → `pnpm db:seed` → `pnpm dev`.

## 3. Configuration per project

Each project owns its credentials; there is no shared root `.env` (D-47). Every folder has a `.env.example` with every key and no values.

| File | Read by | Keys |
| --- | --- | --- |
| `apps/api/.env` | api, worker | [`../backend/integrations.md`](../backend/integrations.md) §6 |
| `packages/db/.env` | migrations, seeds | `DATABASE_DIRECT_URL` (dev branch) |
| `apps/web/.env.local` | web | [`../frontend/README.md`](../frontend/README.md) §5 |
| `apps/admin/.env.local` | admin | [`../frontend/admin.md`](../frontend/admin.md) |

Why per project: least privilege (the web cannot leak a key it never had), each deploy target gets only its own variables, and a reader knows where a key lives from the app that uses it.

Rules: secrets never in `NEXT_PUBLIC_*`; never printed, logged or committed; the API refuses to start with an invalid or missing key and refuses `AI_FAKE=true` or `EMAIL_TRANSPORT=console` in production. In production each service reads its variables from the host secret store.

## 4. Database and storage per environment

- Migrations: generated in the spec branch, applied to `dev` while working; applied to `production` as a release step (S47), never by hand without the user's OK.
- Migrations are backward compatible (add first, remove later) so the previous API version keeps working during a deploy and a rollback is safe.
- Backups: Neon point-in-time restore; one restore drill before launch.
- R2: one private bucket per environment; lifecycle for practice audio handled by the `media.retention` job (90 days, KB 13 §3).

## 5. Production requirements (input for S47)

| Need | Why |
| --- | --- |
| Two long-running Node processes from the same build: `api` and `worker` | pg-boss needs a process that is always on; the worker must not sleep |
| `web` and `admin` as Next.js apps on their own domains | Admin on a separate subdomain (D-24); web is a PWA (HTTPS) |
| Same-origin `/api` from web and admin (Next.js rewrites to the API) | Cookies and CSRF without CORS ([`../architecture.md`](../architecture.md) §2) |
| Region close to the Neon region | Latency of every request |
| Secret store per service | Keys out of the repo |
| Release step that runs migrations before the new API starts | Schema ready before code uses it |
| Health check on `/health`, restart on failure, logs kept ≥ 30 days without personal data | Operations (KB 13 §3) |
| Preview deployments for PRs (nice to have) | Review frontend work |

Candidates to compare in S47 (prices and limits checked on that date): Vercel for web and admin; Railway, Render or Fly.io for api and worker; or one provider for all. Domains depend on the brand (P-1): likely `app.<domain>`, `admin.<domain>` and an API host.

## 6. Release (target, finalised in S47)

1. Release PR `dev → main` approved by the user; tag `v0.<n>.0`.
2. Build once → run migrations (direct URL) → deploy api and worker → deploy web and admin.
3. Smoke check: `/health`, sign-in, open today's plan.
4. Rollback: redeploy the previous build (safe because migrations are backward compatible).
5. Watch Sentry and `ai_calls` for errors, latency and cost.
