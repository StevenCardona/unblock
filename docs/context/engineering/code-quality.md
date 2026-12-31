# Code quality tooling

What checks the code automatically, and why each tool was chosen. Set up in S01; every later spec keeps it green.

---

## 1. Tools

| Concern | Tool | Why this one | Rejected |
| --- | --- | --- | --- |
| Lint | **ESLint 9+ flat config** with `typescript-eslint` (`strictTypeChecked` + `stylisticTypeChecked`) | Type-aware rules (`no-floating-promises`, `no-unsafe-*`, `switch-exhaustiveness-check`) catch real bugs; the only linter with the plugins we need below | **oxlint** (much faster, and type-aware since 2026, but `eslint-plugin-boundaries` and the Next.js/a11y plugins are ESLint-only; speed is not our bottleneck). **Biome** (same plugin gap) |
| Import boundaries | **`eslint-plugin-boundaries`** | Enforces the layer rules of the backend and the module rules of the frontends at lint time, with clear messages | A hand-written architecture test (more code to maintain; ESLint shows the error in the editor) |
| React / Next.js | `eslint-plugin-react-hooks`, `@next/eslint-plugin-next`, `eslint-plugin-jsx-a11y` | Hook rules, Next.js pitfalls (`<img>`, `<a>`), accessibility at write time | — |
| Format | **Prettier** (one root config) + `prettier-plugin-tailwindcss` | Zero discussion about style; Tailwind classes sorted | ESLint stylistic formatting rules (slower, overlap) |
| Types | `tsc --noEmit` per workspace | The compiler is the strictest linter | — |
| Spelling of glossary words | Code review + the glossary | A tool would flag English words, not domain misuse | cspell (noise) |

Config files at the root: `eslint.config.mjs` (shared base + per-app blocks), `.prettierrc`, `.prettierignore`, `.editorconfig`. Apps do not keep their own lint configs; they are blocks of the root config so rules stay identical.

## 2. Rules that matter most

| Rule | Level | Enforces |
| --- | --- | --- |
| `curly: all`, `no-nested-ternary`, `eqeqeq` | error | [`clean-code.md`](clean-code.md) §1 |
| `@typescript-eslint/no-explicit-any`, `no-unsafe-*`, `no-non-null-assertion` | error | [`typescript.md`](typescript.md) §2 |
| `@typescript-eslint/no-floating-promises`, `no-misused-promises`, `await-thenable` | error | Every promise handled (Express 5 handlers return promises) |
| `@typescript-eslint/switch-exhaustiveness-check` | error | New union members handled |
| `@typescript-eslint/consistent-type-imports` | error | `import type` (with `verbatimModuleSyntax`) |
| `no-restricted-exports` with `restrictDefaultExports` (except framework and config files) | error | Named exports |
| `no-restricted-imports` | error | No provider SDK outside `apps/api/src/ai/adapters/`; no `axios` outside `shared/api/`; no `@unblock/db` in frontends; no `../..` |
| `react/no-danger` | error | Never `dangerouslySetInnerHTML` — the single allowed exception is `shared/seo/JsonLd.tsx` (disabled per line with a reason, [`../frontend/seo.md`](../frontend/seo.md) §6) |
| `no-console` | error (api: use the logger) | No stray logs; no personal data leaks through `console` |
| `boundaries/dependencies` | error | §3 |

**Zero warnings:** `pnpm lint` runs with `--max-warnings 0`. A rule is either an error or off; warnings that nobody fixes are noise.

## 3. Boundaries

Elements are matched by path and file suffix; the allowed edges are those of the area docs.

| App | Elements | Rules from |
| --- | --- | --- |
| `apps/api` | `routes` (`*.routes.ts`, `*.admin-routes.ts`), `auth` (Better Auth setup), `use-case`, `repository`, `rule`, `mapper`, `job`, `ai`, `infrastructure`, `shared`, `testing` | [`../backend/architecture.md`](../backend/architecture.md) §3 |
| `apps/web`, `apps/admin` | `app` (routes), `screen`, `component`, `hook`, `api`, `store`, `schema`, `constant`, `util`, `model` per module; `shared`, `ui`, `providers`, `lib` | [`../frontend/architecture.md`](../frontend/architecture.md) §4 |
| Packages | `contracts` imports only `zod`; `db` imports `drizzle-orm`, `pg` and its own files | [`../backend/data.md`](../backend/data.md) |

A boundary violation is fixed by moving code to the right layer, never by disabling the rule.

## 4. When the checks run

| When | What |
| --- | --- |
| In the editor | ESLint and TypeScript (VS Code extensions); format on save with Prettier |
| After an agent edits a file | Prettier on that file (Claude Code hook, proposed in [`../tooling.md`](../tooling.md) §4) |
| Before pushing | `pnpm lint && pnpm typecheck && pnpm test` (AGENTS.md DoD) |
| On every PR | CI runs everything ([`../delivery/ci.md`](../delivery/ci.md)); merging is blocked if red |

No git pre-commit hooks (husky / lint-staged) in the MVP: CI is the gate, and hooks slow commits on Windows + OneDrive. Revisit with the user if unformatted code reaches PRs.
