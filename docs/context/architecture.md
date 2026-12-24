# Architecture

The system at a glance and where every detail lives. Product truth: [`knowledge-base/README.md`](knowledge-base/README.md). Why: [`decisions.md`](decisions.md). Diagrams: [`project/diagrams.md`](project/diagrams.md).

Status: planned (no code yet).

| Area | Start here |
| --- | --- |
| How code is written (all apps) | [`engineering/`](engineering/README.md) |
| Backend: Express API, layers, modules, access, data, jobs | [`backend/`](backend/README.md) |
| Frontend: web PWA and admin, routing, data, SEO, access, PWA | [`frontend/`](frontend/README.md) |
| AI Gateway, speech, exercise types, grading, evaluation | [`ai/`](ai/README.md) |
| Git, CI, environments, releases | [`delivery/`](delivery/version-control.md) |
| Roadmap, SaaS readiness, operations, diagrams | [`project/`](project/README.md) |
| Tables | [`data-model.md`](data-model.md) |
| Security | [`security.md`](security.md) |
| Skills, MCP servers, plugins, agent setup | [`tooling.md`](tooling.md) |

---

## 1. Shape

TypeScript only (D-01). One monorepo (D-02): three apps, two shared packages.

```text
unblock/
  apps/
    api/          Express 5 — owns every rule, every AI call, every write (D-03, D-44); HTTP process + worker process
    web/          Next.js PWA for learners (D-26)
    admin/        Next.js internal panel, separate subdomain (D-24)
  packages/
    db/           Drizzle schema, migrations, seeds (Neon Postgres + pgvector) (D-04)
    contracts/    Zod schemas + inferred types of every HTTP request and response, error codes
  docs/           Knowledge base, technical context, specs, design
  .github/        CI workflow, PR template, Dependabot
  .claude/        Shared agent skills and settings (each app has its own .claude/skills/)
  package.json  pnpm-workspace.yaml  turbo.json  tsconfig.base.json  eslint.config.mjs  .prettierrc  .nvmrc  CHANGELOG.md
```

- Tooling: **pnpm workspaces + catalogs + Turborepo**, strict TypeScript ([`engineering/typescript.md`](engineering/typescript.md)), ESLint + Prettier with import boundaries ([`engineering/code-quality.md`](engineering/code-quality.md)), Vitest + Playwright.
- Package names: `@unblock/api`, `@unblock/web`, `@unblock/admin`, `@unblock/db`, `@unblock/contracts`. Packages export by subpath, no barrels.
- **The API decides; the frontends show.** Levels, scores, XP, unlocks, plans and entitlements are computed in `apps/api` only.
- `packages/contracts` is the single source of the API shape: the API validates input and output with it and generates OpenAPI from it; the frontends type their calls and forms with it.
- **Credentials per project** (D-47): `apps/api/.env`, `packages/db/.env`, `apps/web/.env.local`, `apps/admin/.env.local`.
- No other shared packages unless a spec justifies it (golden rule).

Local ports: api `5446` · web `3002` · admin `3003`.

## 2. Runtime view

```text
Browser (web PWA / admin)
   │  same-origin /api/* (Next.js rewrites to the API; no CORS)        server components prefetch with the user's cookie
   ▼
apps/api — HTTP process (Express 5)
   ├── /api/auth/*  Better Auth: sessions, Google, email OTP, TOTP, admin roles
   ├── modules/<context>:  defineRoute → use cases → repositories → Drizzle   (+ pure rules)
   ├── ai/          AI Gateway: capabilities → adapters        → Gemini, Groq, Azure Speech, …
   └── infrastructure/  R2 (presigned URLs) · Resend · web push · pg-boss (send)
apps/api — worker process (same code): pg-boss jobs and crons
   ▼
Neon Postgres (+ pgvector) — app data and the pg-boss queue
```

- Two processes from the same build: `api` (HTTP) and `worker` (jobs). Locally both start with `pnpm dev`.
- Heavy work (grading, notes, memories, notifications, plans) runs as jobs, never inline in a request.
- Public pages are server-rendered and cached for SEO (`/` es, `/en` en); product pages are per-user and `noindex` ([`frontend/routing-and-rendering.md`](frontend/routing-and-rendering.md)).
- Observability: Sentry in api, worker, web and admin; PostHog in web and admin (D-25).

## 3. Scalability notes (mapped, not a priority)

- The API is stateless: scale horizontally; rate limits then need a shared store (D-59).
- Neon pooled connections for HTTP; a direct connection for pg-boss, migrations and seeds.
- Pre-generated daily plans, the shared exercise pool and the TTS cache keep "open the app" fast and AI cost low.
- If pg-boss becomes a bottleneck, the queue moves to Redis/BullMQ behind the same `JobQueue` ([`backend/jobs.md`](backend/jobs.md) §4).
