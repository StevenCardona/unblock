# S01 — Repository, tooling and CI

| Field | Value |
| --- | --- |
| Status | Done |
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

1. [x] Check current versions (Node LTS, pnpm, TypeScript, ESLint, typescript-eslint, eslint-plugin-boundaries, Prettier, Turborepo, Vitest, Zod) with context7 / npm; note them with the date.
2. [x] `.gitignore` (AGENTS.md §7 list + `coverage/`, `playwright-report/`, `test-results/`, `.env*` except `.env.example`).
3. [x] Root `package.json` (private, `packageManager`, `engines`), `pnpm-workspace.yaml` with `apps/*`, `packages/*` and `catalog:`; `.nvmrc`.
4. [x] `turbo.json` with `build`, `lint`, `typecheck`, `test`, `dev` (persistent) tasks and outputs.
5. [x] `tsconfig.base.json` (flags of D-49) and `packages/contracts/tsconfig.json`.
6. [x] `eslint.config.mjs`: base rules of [`code-quality.md`](../context/engineering/code-quality.md) §2, boundaries for `packages/*`; `--max-warnings 0`. Prettier + `.prettierignore` + `.editorconfig`.
7. [x] `packages/contracts` common schemas + tests (problem shape with `status`, `code`, `fields`, `meta`, `requestId`; global error codes of [`backend/http.md`](../context/backend/http.md) §6).
8. [x] CI workflow (`quality`, `audit`) with pnpm cache and concurrency; PR template ([`ci.md`](../context/delivery/ci.md) §2); Dependabot config.
9. [x] `CHANGELOG.md` (Keep a Changelog, `Unreleased`); README commands section.
10. [x] Create `dev` from `main`; with the user's OK push it and set branch protection on `main` and `dev` (required checks, PR required with 0 approvals, administrators included, no force-push, no deletion), and make `dev` the default branch, with the GitHub CLI (`gh`, installed and signed in by the user).
11. [x] Open the S01 PR from the spec branch into `dev` (with the user's OK) and watch CI.

## Acceptance criteria

- [x] AC1 — Clean clone + `pnpm install --frozen-lockfile` + `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` pass with 0 warnings · *verify:* run in a fresh folder.
- [x] AC2 — A deliberate `any`, a missing brace and a floating promise in a scratch file each fail lint · *verify:* try and revert.
- [x] AC3 — `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes` are active · *verify:* a scratch snippet fails typecheck.
- [x] AC4 — CI runs `quality` and `audit` on the PR and both are required for merging into `dev` and `main` · *verify:* GitHub PR checks + branch settings screenshot.
- [x] AC5 — `pnpm audit --audit-level=high` passes · *verify:* CI log.
- [x] AC6 — Contracts tests pass and the problem schema matches http.md §6 · *verify:* `pnpm --filter @unblock/contracts test`.
- [x] AC7 — No secret or `.env` is tracked · *verify:* `git ls-files | grep -i env` shows only `.env.example` files (none yet).

## Docs to update

- [x] AGENTS.md §9 commands (exact scripts) · README status · CHANGELOG first entry · versions noted in this close-out.

## Open questions

Resolved 2026-12-25: repository `StevenCardona/unblock` (D-60), public on GitHub Free with branch protection, PRs and CI (D-62); Claude Code hooks and spec skills in place before S01 (D-61). Reviewed with the user the same day: TypeScript 6 (D-64), Node 26 and pnpm 12 without Corepack (D-65), `dev` as default branch and 0 required approvals (D-66), only the two contracts S02 needs.

## Follow-ups

## Close-out

Closed on 2026-12-25. PR: [#1](https://github.com/StevenCardona/unblock/pull/1).

**Versions (npm, nodejs.org and GitHub, checked 2026-12-25):** Node 26.15.1 · pnpm 12.30.1 · TypeScript 6.0.3 · ESLint 10.17.0 · typescript-eslint 8.77.0 · eslint-plugin-boundaries 7.4.5 · Prettier 3.10.3 · Turborepo 2.11.17 · Vitest 5.1.2 · Zod 4.6.7 · `actions/checkout` v7 · `actions/cache` v6 · `pnpm/setup` v3.

| AC | Evidence |
| --- | --- |
| AC1 | Fresh `git clone` + `pnpm install --frozen-lockfile`: `lint`, `typecheck`, `test` (16 tests) and `build` exit 0 with 0 lint warnings |
| AC2 | Scratch file: `no-explicit-any`, `curly` and `no-floating-promises` reported as errors, also `boundaries/dependencies` for an import other than `zod`; file removed |
| AC3 | Same file: TS2532 (indexed access) and TS2375 (`exactOptionalPropertyTypes`) |
| AC4 | PR #1: `quality` and `audit` pass ([run](https://github.com/StevenCardona/unblock/actions/runs/51852751499)). GitHub API: both checks are required on `dev` and `main`, administrators included, 0 approvals, no force-push, no deletion; `dev` is the default branch |
| AC5 | `pnpm audit --audit-level=high`: no known vulnerabilities (local and in the `audit` check of the PR) |
| AC6 | 16 tests pass; the three examples of http.md §6 and its 9 global codes are covered |
| AC7 | `git ls-files` lists no env file; the only matches for `env` are a hook and three skill documents |

**Deviations:**

- No root `audit` script: `pnpm audit` is a built-in command.
- `pnpm build` runs no task yet and Turborepo says so: `contracts` is consumed as source; the first build arrives with S02.
