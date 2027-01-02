# Dependencies and package management

How packages enter, stay current and leave. Few, well-known dependencies are a feature: every package is code we did not write but must trust, update and secure.

---

## 1. Package manager and workspace

- **pnpm** (version pinned in the root `package.json` `packageManager` field; installed on its own, without Corepack, D-65). Strict `node_modules`: a package can import only what it declares, so hidden dependencies fail early.
- **Workspaces:** `apps/*`, `packages/*` in `pnpm-workspace.yaml`. Internal packages are referenced as `"@unblock/contracts": "workspace:*"`.
- **Turborepo** runs tasks (`dev`, `build`, `lint`, `typecheck`, `test`) with caching and the dependency graph.
- **Node.js** active LTS, pinned in `.nvmrc` and `engines` (S01 writes the exact version and the date checked).
- The lockfile `pnpm-lock.yaml` is always committed; CI installs with `--frozen-lockfile`.

## 2. Versions

- **pnpm catalogs** (`catalog:` in `pnpm-workspace.yaml`) hold the version of every dependency used by more than one workspace (TypeScript, Zod, React, Next.js, Vitest, ESLint, Drizzle…). One upgrade updates every app at once; web and admin can never drift apart.
- Ranges are caret (`^`) inside the catalog; the lockfile fixes the real version. Upgrades happen through Dependabot PRs or a deliberate `chore/` branch.
- Latest stable versions when a spec adds a package; never a beta or RC in `main` without a decision row.

## 3. How a package gets in

A new dependency needs all of these, written in the PR description:

1. **A spec needs it** (golden rule). "Might be useful" is not a reason.
2. **The platform cannot do it reasonably:** Node.js, the browser, React, Next.js or an existing dependency already covers many needs (`crypto.randomUUID`, `Intl`, `fetch`, `structuredClone`).
3. **Health:** maintained (release in the last 6 months), widely used, TypeScript types included, compatible license (MIT, Apache-2.0, BSD, ISC).
4. **Weight (frontends):** size checked; heavy libraries load with `next/dynamic` and never in the first screen.
5. **Security:** no known high/critical advisory; no install scripts unless expected (pnpm asks to approve build scripts).

## 4. The planned dependency list

The stack is decided; these are the packages each area may add when its spec arrives. Anything else follows §3.

| Area | Packages |
| --- | --- |
| All | `typescript`, `zod`, `vitest`, `eslint` + plugins of [`code-quality.md`](code-quality.md), `prettier` |
| `apps/api` | `express`, `helmet`, `express-rate-limit`, `pino`, `pino-http`, `better-auth`, `drizzle-orm`, `pg`, `pg-boss`, `@asteasolutions/zod-to-openapi`, `@scalar/express-api-reference`, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `resend`, `web-push`, `ts-fsrs`, `@sentry/node`, provider SDKs (only in AI adapters), dev: `tsx`, `tsdown`, `supertest`, `@electric-sql/pglite`, `@electric-sql/pglite-pgvector` |
| `packages/db` | `drizzle-orm`, `pg`, dev: `drizzle-kit`, `tsx` |
| `apps/web` | `next`, `react`, `react-dom`, `server-only`, `@tanstack/react-query`, `axios`, `zustand`, `nuqs`, `react-hook-form`, `@hookform/resolvers`, `next-intl`, `better-auth` (client), `react-markdown` (legal texts, D-84), `tailwindcss`, shadcn/ui deps (`radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`), `motion`, `@rive-app/react-canvas`, `posthog-js`, `@sentry/nextjs`, dev: `@testing-library/react`, `@testing-library/user-event`, `jsdom`, `@playwright/test` |
| `apps/admin` | The web list minus Rive and motion; plus `@tanstack/react-table`, `qrcode.react`, `recharts` (shadcn charts) |

Why these and not the alternatives is in each area README ([`../backend/README.md`](../backend/README.md) §3, [`../frontend/README.md`](../frontend/README.md) §3).

## 5. Keeping them healthy

- **Dependabot** weekly, grouped minor + patch per ecosystem; security updates immediately ([`../delivery/ci.md`](../delivery/ci.md) §4).
- **`pnpm audit --audit-level=high`** in CI and in the Definition of Done: no high or critical advisory reaches `dev`.
- A major upgrade is its own `chore/` PR with the release notes read and the apps run.
- **Removing** an unused dependency is always welcome (`pnpm why <name>` before removing).
