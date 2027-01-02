# Development tooling — skills, MCP servers, plugins

What AI agents use to build Unblock, where it is installed and when to use it. Repo rules ([`../../AGENTS.md`](../../AGENTS.md), [`engineering/`](engineering/README.md)) always win over a skill's generic advice. New skills, servers or plugins need the user's OK (D-58).

---

## 1. Skills — installed per scope

Installed with `npx skills add <source> -s <skill> -a claude-code -p -y --copy` **from the folder of the scope**, so each project has its own skills (the user's request) and each scope pins them in its own `skills-lock.json`. Checked on **2026-12-21/22**: sources, security assessment of the skills CLI, and the content of any flagged skill (all flagged ones are documentation only, kept).

**Root — `.claude/skills/` (shared by everyone)**

| Skill | Source | Use it for |
| --- | --- | --- |
| `caveman` | `JuliusBrussee/caveman` | Terse replies to save tokens: `/caveman` (stop with "stop caveman"). Real savings are modest (~10% in independent tests); not for docs or user-facing text |
| `turborepo` | `vercel/turborepo` (official) | Monorepo tasks, caching, pipelines, env in `turbo.json` |
| `typescript-magician` | `mcollina/skills` | Hard types, removing `any`, generics, type guards |
| `tdd` | `mattpocock/skills` | Test-first work on rules and use cases |
| `documentation` | `mcollina/skills` | Structuring docs (Diátaxis) |
| `documentation-and-adrs` | `addyosmani/agent-skills` | Decision rows, detecting stale docs |
| `writing-changelogs` | (skills.sh) | `CHANGELOG.md` entries and release notes |
| `design-doc-mermaid` | `SpillwaveSolutions/design-doc-mermaid` | Diagrams in [`project/diagrams.md`](project/diagrams.md) (its scripts only call mermaid-cli; reviewed) |

**Backend — `apps/api/.claude/skills/`**

| Skill | Source | Use it for |
| --- | --- | --- |
| `node` | `mcollina/skills` (Node.js core contributor) | Node + TypeScript practices: async, errors, streams, graceful shutdown, env |
| `api-and-interface-design` | `addyosmani/agent-skills` | Endpoint and contract design |
| `neon-postgres` · `neon-drizzle` | `neondatabase` (official) | Neon branches, pooled vs direct, Drizzle schema and migrations |
| `better-auth-best-practices` · `better-auth-security-best-practices` · `email-and-password-best-practices` | `better-auth/skills` (official) | Auth setup, 2FA, lockout, sessions (no Express-specific skill exists; the official Better Auth Express guide is the reference) |
| `vitest` | `antfu/skills` | Tests |

**Web — `apps/web/.claude/skills/`**

| Skill | Source | Use it for |
| --- | --- | --- |
| `vercel-react-best-practices` · `vercel-composition-patterns` | `vercel-labs/agent-skills` (official) | React/Next.js performance, composition (slots, compound components) |
| `next-cache-components-adoption` · `next-performance` · `next-dev-loop` | `vercel/next.js` (official) | Cache Components, performance, verifying changes in the running app |
| `web-design-guidelines` · `frontend-design` | `vercel-labs/agent-skills`, `anthropics/skills` (official) | UI review, visual design and wireframes |
| `shadcn` | `shadcn-ui/ui` (official) | Adding and theming components |
| `seo` · `core-web-vitals` · `accessibility` | `addyosmani/web-quality-skills` | SEO guidelines, performance budgets, WCAG checks |
| `playwright-best-practices` | `currents-dev/playwright-best-practices-skill` | Writing e2e flows |
| `playwright-cli` | `microsoft/playwright-cli` (official) | Driving the browser to verify a screen |
| `vitest` | `antfu/skills` | Tests |

**Admin — `apps/admin/.claude/skills/`** (S38, copies of the ones of the web): `vercel-react-best-practices`, `shadcn`, `accessibility`, `vitest`. For tables, `@tanstack/react-table` ships its own guides in `node_modules/@tanstack/react-table/skills/`; read them there, they match the installed version.

**Planned for later specs:** `sentry-sdk-setup` (`getsentry`, S47), `posthog-instrumentation` (`posthog`, S37), a hosting skill for the host chosen in S47.

## 2. MCP servers (`.mcp.json`, root)

No tokens in the file; OAuth on first use with `/mcp`.

| Server | Use |
| --- | --- |
| `context7` | Up-to-date docs of any library (Express, Drizzle, Better Auth, pg-boss, Next.js, next-intl, TanStack Query…) |
| `neon` | Inspect branches and schema, run checks — **`dev` branch only**; never writes to production without the user's OK |
| `shadcn` | Browse and add components |
| `next-devtools` | Next.js 16 dev server insight (routes, errors, cache) while `next dev` runs; used by `next-dev-loop` |

Later: `sentry` (read production errors, S47). GitHub through the `gh` CLI.

## 3. Plugins (`.claude/settings.json`)

From the official marketplace `claude-plugins-official`, enabled at project level (each person accepts them on first use):

| Plugin | Use |
| --- | --- |
| `pr-review-toolkit` | Review a spec's diff before asking for the merge (code, tests, comments, types) |
| `security-guidance` | Warns while editing about risky patterns (injection, XSS, secrets) |

Proposed, not enabled: `typescript-lsp` (needs a global language server), `commit-commands` (our commits follow version-control.md by hand).

## 4. When to use what

| Task involves… | Use |
| --- | --- |
| Monorepo, pipelines | `turborepo` |
| Express, Node, errors, shutdown | `node`, MCP `context7` |
| Endpoint and contract design | `api-and-interface-design` |
| Neon, Drizzle, migrations | `neon-postgres`, `neon-drizzle`, MCP `neon` |
| Auth, sessions, 2FA | `better-auth-*` |
| React / Next.js code, caching | `vercel-react-best-practices`, `vercel-composition-patterns`, `next-cache-components-adoption`, `next-performance` |
| Components and theming | `shadcn`, MCP `shadcn` |
| Design, wireframes, UI review | `frontend-design`, `web-design-guidelines`, `accessibility` |
| SEO and performance | `seo`, `core-web-vitals`, `next-performance` |
| Tests | `vitest`, `tdd`, `playwright-best-practices` |
| Checking a screen in the browser | `next-dev-loop`, `playwright-cli`, MCP `next-devtools` |
| Hard TypeScript | `typescript-magician` |
| Docs, decisions, diagrams, changelog | `documentation`, `documentation-and-adrs`, `design-doc-mermaid`, `writing-changelogs` |
| Reviewing a PR | plugin `pr-review-toolkit` |

## 5. Claude Code project setup (in place since 2026-12-25, D-61)

| Item | Where | What it does |
| --- | --- | --- |
| Permissions | `.claude/settings.json` | Allow-list for `pnpm lint/typecheck/test/build` and `git status/diff/log` |
| Hook before tools | `.claude/hooks/block-env-files.mjs` | Blocks `Read`, `Grep`, `Glob`, `Bash` and `PowerShell` calls that name an env file (`.env`, `.env.local`…); `.env.example` is allowed. Strict on purpose: a shell command that only mentions `.env` is blocked too (edit docs with the editor tools), and copying `.env.example` to `.env` is done by the person |
| Hook after edits | `.claude/hooks/format-edited-file.mjs` | Runs the repo's Prettier on the written or edited file (Markdown is ignored: docs are formatted by hand) |
| `/start-spec S<NN>` | `.claude/skills/start-spec/` | Checks the spec is `Ready`, branches from `dev`, sets it `In progress`, reads the context of AGENTS.md §3, proposes the plan and waits for the OK |
| `/close-spec S<NN>` | `.claude/skills/close-spec/` | Runs the Definition of Done, verifies each criterion, writes the close-out, updates the specs README and CHANGELOG, drafts the PR text and asks before pushing |

The two skills belong to the project (not in `skills-lock.json`) and run only when a person types them. Review or turn off the hooks with `/hooks`.
