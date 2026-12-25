# S01 — Repository, tooling and CI

| Field | Value |
| --- | --- |
| Status | In progress |
| Milestone | M0 — Foundation ([roadmap](../context/project/roadmap.md)) |
| Areas | repo · contracts · docs |
| Branch | `spec/s01-repository-tooling-ci` (from `main`; `dev` is created in this spec) |
| Depends on | — |
| Product (KB) | — (technical foundation) |
| Read first | [`engineering/`](../context/engineering/README.md) (all), [`delivery/version-control.md`](../context/delivery/version-control.md), [`delivery/ci.md`](../context/delivery/ci.md), [`delivery/release-notes.md`](../context/delivery/release-notes.md) |

## Goal

The repository exists on GitHub with the monorepo skeleton, the strict TypeScript and lint setup, the shared contracts package, CI on every PR and the files every later spec relies on. `pnpm lint`, `typecheck`, `test`, `build` and `audit` pass on an almost empty repo, locally and in CI.

## Scope

**In:**

- `dev` branch (default branch on GitHub, D-66) and branch protection on `main` and `dev`. Already done before S01: the GitHub repository `StevenCardona/unblock` with `main` holding the docs, skills, MCP and Claude Code config (public, D-62).
- pnpm workspace with catalogs, `packageManager` (no Corepack, D-65), `.nvmrc`, Turborepo pipeline.
- `tsconfig.base.json` with every flag of [`typescript.md`](../context/engineering/typescript.md).
- Root `eslint.config.mjs` (typescript-eslint strictTypeChecked, boundaries plugin wired with the package rules for now, import rules), Prettier, `.editorconfig`.
- `packages/contracts`: package setup with subpath exports, `common/problem.ts` and `common/error-code.ts` (global codes), each with a small test.
- CI workflow (`quality`, `audit`), PR template, Dependabot, `CHANGELOG.md`, `.gitignore`, root `README.md` commands.

**Out (and where it goes):**

- Other shared schemas (`skill`, `sublevel`, `cefr-level`, `local-date`, `pagination`) → the first spec that uses each one.
- Express app → S02 · database → S03 · Next.js apps → S08, S38 · e2e job → S15 · deploy workflow → S47.
- Claude Code permissions, hooks and the `/start-spec` `/close-spec` skills → already in place ([`tooling.md`](../context/tooling.md) §5, D-61).

## Product rules

None (technical). Ports reserved: api 5446, web 3002, admin 3003 (D-02).

## Design

### Data

None.

### Repository layout after S01

```text
unblock/
  .github/workflows/ci.yml  .github/pull_request_template.md  .github/dependabot.yml
  .claude/  .mcp.json  apps/api/.claude/  apps/web/.claude/     (already present)
  packages/contracts/  package.json  tsconfig.json  vitest.config.ts  src/common/*.ts
  docs/
  package.json  pnpm-workspace.yaml  turbo.json  tsconfig.base.json  eslint.config.mjs
  .prettierrc  .prettierignore  .editorconfig  .nvmrc  .gitignore  CHANGELOG.md  README.md  AGENTS.md  CLAUDE.md
```

Root scripts: `dev`, `build`, `lint`, `typecheck`, `test`, `format`, `audit` (all through Turborepo except `audit` and `format`).

## Decisions

- Node LTS version and pnpm version: the latest at the start date, written in the close-out (D-50, D-65). TypeScript stays on 6.x (D-64).
- `packages/contracts` depends only on `zod`; it is consumed as TypeScript source by the apps (no build step) unless S02 finds a reason to build it.

## Tasks

1. [ ] Check current versions (Node LTS, pnpm, TypeScript, ESLint, typescript-eslint, eslint-plugin-boundaries, Prettier, Turborepo, Vitest, Zod) with context7 / npm; note them with the date.
2. [ ] `.gitignore` (AGENTS.md §7 list + `coverage/`, `playwright-report/`, `test-results/`, `.env*` except `.env.example`).
3. [ ] Root `package.json` (private, `packageManager`, `engines`), `pnpm-workspace.yaml` with `apps/*`, `packages/*` and `catalog:`; `.nvmrc`.
4. [ ] `turbo.json` with `build`, `lint`, `typecheck`, `test`, `dev` (persistent) tasks and outputs.
5. [ ] `tsconfig.base.json` (flags of D-49) and `packages/contracts/tsconfig.json`.
6. [ ] `eslint.config.mjs`: base rules of [`code-quality.md`](../context/engineering/code-quality.md) §2, boundaries for `packages/*`; `--max-warnings 0`. Prettier + `.prettierignore` + `.editorconfig`.
7. [ ] `packages/contracts` common schemas + tests (problem shape with `status`, `code`, `fields`, `meta`, `requestId`; global error codes of [`backend/http.md`](../context/backend/http.md) §6).
8. [ ] CI workflow (`quality`, `audit`) with pnpm cache and concurrency; PR template ([`ci.md`](../context/delivery/ci.md) §2); Dependabot config.
9. [ ] `CHANGELOG.md` (Keep a Changelog, `Unreleased`); README commands section.
10. [ ] Create `dev` from `main`; with the user's OK push it and set branch protection on `main` and `dev` (required checks, PR required with 0 approvals, administrators included, no force-push, no deletion), and make `dev` the default branch, with the GitHub CLI (`gh`, installed and signed in by the user).
11. [ ] Open the S01 PR from the spec branch into `dev` (with the user's OK) and watch CI.

## Acceptance criteria

- [ ] AC1 — Clean clone + `pnpm install --frozen-lockfile` + `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` pass with 0 warnings · *verify:* run in a fresh folder.
- [ ] AC2 — A deliberate `any`, a missing brace and a floating promise in a scratch file each fail lint · *verify:* try and revert.
- [ ] AC3 — `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes` are active · *verify:* a scratch snippet fails typecheck.
- [ ] AC4 — CI runs `quality` and `audit` on the PR and both are required for merging into `dev` and `main` · *verify:* GitHub PR checks + branch settings screenshot.
- [ ] AC5 — `pnpm audit --audit-level=high` passes · *verify:* CI log.
- [ ] AC6 — Contracts tests pass and the problem schema matches http.md §6 · *verify:* `pnpm --filter @unblock/contracts test`.
- [ ] AC7 — No secret or `.env` is tracked · *verify:* `git ls-files | grep -i env` shows only `.env.example` files (none yet).

## Docs to update

- [ ] AGENTS.md §9 commands (exact scripts) · README status · CHANGELOG first entry · versions noted in this close-out.

## Open questions

Resolved 2026-12-25: repository `StevenCardona/unblock` (D-60), public on GitHub Free with branch protection, PRs and CI (D-62); Claude Code hooks and spec skills in place before S01 (D-61). Reviewed with the user the same day: TypeScript 6 (D-64), Node 26 and pnpm 12 without Corepack (D-65), `dev` as default branch and 0 required approvals (D-66), only the two contracts S02 needs.

## Follow-ups

## Close-out
