# AGENTS.md — Unblock

Operating manual for **any** coding agent (Claude Code, Codex, Cursor…) and for humans working in this repo. If something here conflicts with a spec or the knowledge base, **stop and ask** — do not guess.

---

## 1. Golden rule — simple and professional

- **Professional, clean code, good architecture and patterns — without over-engineering.**
- **Build only what was asked or discussed.** No extra features, layers, abstractions, packages, endpoints or config "just in case". If you think something is needed, propose it and wait for the user's OK.
- **Prefer the obvious solution.** Interfaces only where there are real second implementations: AI adapters (one per provider) and, later, the payment provider. No mediators, no interface per use case, no generic repositories, no DI container, no wrappers around framework APIs. The one HTTP helper is `defineRoute` (D-45).
- **Few, readable files.** A new reader should follow a use case from route to database in a few minutes.
- **Simple docs too.** Short, direct, no repetition. Update the one place that owns the information.

Before opening a spec and before merging it, ask: *"Is there anything here nobody asked for? Could this be simpler and still correct?"*

---

## 2. What this repo is

**Unblock**: a game-like PWA where Spanish-speaking tech professionals learn work English. Per-skill levels (L, S, R, W) from an adaptive placement test, a personal path of 2D worlds with guides, AI-generated and AI-graded exercises, a Study section, XP, gems, streaks, quests and reminders. An internal admin panel manages users, content, AI and metrics.

TypeScript only: `apps/api` (**Express 5**) owns every rule, AI call and write; `apps/web` (Next.js PWA) and `apps/admin` (Next.js) only show what the API returns. Neon Postgres + Drizzle; Better Auth; AI through the AI Gateway (capabilities + adapters).

Sister projects with the same working rules: `carlegder` (CarLedger), `prepwise`, `rag-portal`. Their lessons are folded into the docs below.

---

## 3. Read order — before any change

1. This file.
2. [`docs/context/knowledge-base/README.md`](docs/context/knowledge-base/README.md) — the product directory — and the KB files the task touches. Unknown fact → `[por confirmar]` and ask.
3. [`docs/context/engineering/`](docs/context/engineering/README.md) — how code is written (clean code, naming, TypeScript, quality, dependencies, testing, docs).
4. The area README and the files it points to:
   - API, database, contracts → [`docs/context/backend/`](docs/context/backend/README.md) (incl. `api-access.md`)
   - Web or admin → [`docs/context/frontend/`](docs/context/frontend/README.md) (incl. `seo.md`, `seo-registry.md`, `feature-access.md`) + [`docs/design/DESIGN.md`](docs/design/DESIGN.md) + the S07 wireframes
   - AI → [`docs/context/ai/`](docs/context/ai/README.md)
   - Git, PRs, CI, environments, releases → [`docs/context/delivery/`](docs/context/delivery/version-control.md)
5. [`data-model.md`](docs/context/data-model.md) and [`security.md`](docs/context/security.md) when tables, routes, uploads or AI calls change.
6. The active spec and the status table in [`docs/specs/README.md`](docs/specs/README.md).

Never call an endpoint or read a field that is not in `packages/contracts`.

---

## 4. Repo map

```text
README.md  CHANGELOG.md     Project overview · what shipped (from S01)
AGENTS.md  CLAUDE.md        Agent instructions (CLAUDE.md imports this file)
.claude/  .mcp.json         Shared skills and settings · MCP servers (docs/context/tooling.md)
apps/api/                   Express API + worker (from S02); own .claude/skills and .env
apps/web/                   Next.js PWA for learners (from S08); own .claude/skills and .env.local
apps/admin/                 Next.js admin panel (from S38); own .claude/skills and .env.local
packages/db/                Drizzle schema, migrations, seeds (from S03); own .env for migrations
packages/contracts/         Zod schemas + types shared by api, web, admin (from S01)
.github/                    CI workflow, PR template, Dependabot (from S01)
docs/context/               knowledge-base/ (Spanish, product truth) · architecture.md (overview) · engineering/ ·
                            backend/ · frontend/ · ai/ · delivery/ · project/ · tooling.md · data-model.md · security.md · decisions.md
docs/specs/                 What to build — S01…S48, one spec = one branch = one PR; README = order, status, phase 2 backlog
docs/design/                Visual system and wireframes
```

---

## 5. Workflow — spec → branch → PR → dev

Branches: `main` (stable) ← `dev` (integration) ← `spec/s<nn>-<slug>` (one per spec). Git, PR and CI rules: [`docs/context/delivery/`](docs/context/delivery/version-control.md).

1. `git checkout dev` → `git pull` → `git checkout -b spec/s<nn>-<slug>`
2. Check the spec is `Ready` (Definition of Ready in [`docs/specs/README.md`](docs/specs/README.md)); set it `In progress`; present a short plan to the user.
3. Implement the tasks in order; small commits (Conventional Commits, English).
4. Verify the acceptance criteria against the running system; write the *Close-out* in the spec.
5. Spec → `Done` in the spec file and the specs README; changelog line; commit on the spec branch.
6. **Ask the user**, then push and open the PR into `dev`; CI must be green; the user approves and it is merged with a merge commit.
7. Next spec starts again from `dev`.

Rules: one spec at a time; extra ideas go to the spec's *Follow-ups* or the phase 2 backlog; a spec is not `Done` while an acceptance criterion is unverified; push, PR, merge, merge to `main` or rewrite history only with explicit user approval.

---

## 6. Architecture (summary)

- **The API decides.** Levels, mastery, scores, XP, gems, streaks, unlocks, plans and entitlements are computed only in `apps/api`. Frontends validate UX only.
- **Backend layers inside each module** (`modules/<context>/`): `*.routes.ts` (`defineRoute`: access, rate limit, contract schemas, call one use case) → `use-cases/<name>/<name>.use-case.ts` (class, owns the transaction, checks prerequisites and entitlements) → `repositories/*.repository.ts` (concrete Drizzle classes, filtered by user) + `rules/` (pure functions). Cross-module writes only through the other module's use case. A foreign id → 404. Errors: `AppError` with a code from `packages/contracts`.
- **Access** is mapped per endpoint group in `backend/api-access.md` and per screen in `frontend/feature-access.md`.
- **AI only through the gateway:** `ai.run('<capability>', input, context)`. Never import a provider SDK outside `apps/api/src/ai/adapters/`. Prompts in `prompts`, routes and model params in `ai_routes`; never hard-code a model, key or prompt.
- **Configurable numbers** only from `app_settings` through the settings service.
- **Entitlements:** any feature of KB 12 §4 is checked through `entitlements` even while everything is free.
- Heavy work runs as pg-boss jobs in the worker, never inline in a request.
- **Frontend:** `src/app/` routes only — public pages under `[locale]` (es `/`, en `/en`), product under `(product)` with `(auth)`, `onboarding`, `(app)`, `(focus)`. A `page.tsx` is the server entry: metadata (`buildMetadata`), params, server prefetch, `HydrationBoundary` + `Suspense`, screen. `src/modules/<module>/` (`screens/ components/ hooks/ apis/ stores/ schemas/ constants/ utils/ models/`, only what is needed); a module imports only another module's `components/`, `hooks/` and `models/`. HTTP only through `shared/api/httpClient` (browser) and `serverApi` (server). React Query for server state; Zustand only for listed client flows; API types only from `packages/contracts`.
- **SEO** on every route, recorded in `frontend/seo-registry.md`.

Details: [`docs/context/architecture.md`](docs/context/architecture.md) and the area folders.

---

## 7. Conventions

- English for identifiers, files, tables, routes, config keys, logs, comments, commits, specs and technical docs. **The knowledge base stays in Spanish.** User-visible text only in `messages/es.json` and `messages/en.json` (admin: `es.json` only).
- Names come from the glossary ([`docs/context/knowledge-base/glosario.md`](docs/context/knowledge-base/glosario.md)) — never `data`, `item`, `helper`, `x`, `tmp` ([`naming.md`](docs/context/engineering/naming.md)).
- Files: kebab-case with role suffix in `apps/api` and `packages/*`; PascalCase components and camelCase files in web and admin.
- **Braces always**; no one-liners that hide steps; one public thing per file; no catch-all files; no barrels.
- TypeScript strict (flags in [`typescript.md`](docs/context/engineering/typescript.md)), no `any`, named exports, Prettier, ESLint with zero warnings; never `dangerouslySetInnerHTML` (only the JSON-LD component); no hex colours in components.
- Tables and columns snake_case. Timestamps UTC; the learner's day uses the profile's IANA timezone.
- **Credentials per project** (`apps/api/.env`, `packages/db/.env`, `apps/web/.env.local`, `apps/admin/.env.local`) — never in code, docs, logs or commits; never a secret in `NEXT_PUBLIC_*`.
- Never log or send to analytics: emails, names, birth dates, free texts, transcripts or audio keys. Never send to an AI provider more personal data than [`security.md`](docs/context/security.md) allows.
- Evaluation sets, rule fixtures and end-to-end checks live in the repo. Never commit `.env*`, `node_modules/`, `.next/`, `dist/`, `.turbo/`. Before committing, `git status` must show every new source file.

---

## 8. Definition of Done

- [ ] Spec tasks done; acceptance criteria verified (evidence in the close-out)
- [ ] Golden rule respected — nothing unrequested, nothing over-built
- [ ] `pnpm lint` (0 warnings), `pnpm typecheck`, `pnpm test`, `pnpm build` green locally and in CI; the apps run
- [ ] `pnpm audit` with no high/critical
- [ ] Tests of [`testing.md`](docs/context/engineering/testing.md) §3 for what the spec added
- [ ] Security checklist of [`security.md`](docs/context/security.md) §6 for new routes, uploads and AI calls
- [ ] Frontend: checked in the browser against the running API, desktop and mobile width, es and en; e2e flow updated if it is a critical flow
- [ ] SEO registry rows for every route touched; access docs rows for every endpoint group or gated feature touched
- [ ] Docs updated only where behaviour changed (KB, `data-model.md`, area docs, `decisions.md`); spec status in the specs README; `CHANGELOG.md` line
- [ ] PR opened with the user's OK; user approved the merge to `dev`

---

## 9. Commands

```bash
# Available
pnpm install
pnpm dev            # api :5446, reference at /docs + worker, web :3002 from S08, admin :3003 from S38
pnpm lint           # ESLint, 0 warnings
pnpm typecheck
pnpm test
pnpm build
pnpm format         # Prettier on code and config; Markdown is formatted by hand
pnpm audit --audit-level=high
pnpm db:generate --name s<nn>-<slug>               # Drizzle migration from schema changes (review the SQL)
pnpm db:migrate     # apply migrations · Neon dev server only
pnpm db:seed        # refresh the seeds · Neon dev server only
pnpm --filter @unblock/contracts test              # one workspace
pnpm --filter @unblock/web e2e                     # Playwright: builds and starts its own API and web

# With their specs
pnpm --filter @unblock/api ai:evaluate -- …        # golden-set run (from S04)
```

---

## 10. Skills, MCP servers and plugins

Installed per scope — root `.claude/skills/` (shared), `apps/api/.claude/skills/`, `apps/web/.claude/skills/` (admin from S38) — each pinned in its `skills-lock.json`; MCP servers in `.mcp.json`; plugins in `.claude/settings.json`. Full list and "when to use what": [`docs/context/tooling.md`](docs/context/tooling.md). Use them **without being asked** when the task matches. Repo rules always win over a skill's generic advice. New skills, servers or plugins need the user's OK.
