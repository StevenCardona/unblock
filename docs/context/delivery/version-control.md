# Version control

How code moves from a branch to `dev` and `main`. The spec workflow itself (Ready → In progress → Done) is in [`../../../AGENTS.md`](../../../AGENTS.md) §5; this file owns the git and pull request rules. CI: [`ci.md`](ci.md).

Decision D-37: private GitHub repository from S01, one pull request per spec, CI on every pull request.

---

## 1. Repository

- One private GitHub repository for the monorepo, created in S01 with the user's OK.
- Default branch `main`. Lockfile (`pnpm-lock.yaml`) always committed.
- Never committed: `.env*` (except `.env.example`), `node_modules/`, `.next/`, `dist/`, `.turbo/`, `coverage/`, `playwright-report/`, `test-results/`. Before committing, `git status` must show every new source file (a file hidden by `.gitignore` breaks a clean clone).

## 2. Branches

```text
main  ◄── release PR ──  dev  ◄── PR per spec ──  spec/s16-exercise-engine
```

| Branch | From → into | Use |
| --- | --- | --- |
| `main` | ← `dev` | Stable; what production runs (once S47 deploys it) |
| `dev` | ← spec and small branches | Integration; always green |
| `spec/s<nn>-<slug>` | `dev` → `dev` | One per spec: `spec/s16-exercise-engine`, `spec/s19-player-core` |
| `fix/<slug>` | `dev` → `dev` | A bug found outside the active spec |
| `docs/<slug>` · `chore/<slug>` | `dev` → `dev` | Documentation-only or tooling changes outside a spec |
| `hotfix/<slug>` | `main` → `main` and `dev` | Urgent production fix (from S47 on) |

Branch names in English, lowercase, kebab-case. One spec at a time.

## 3. Commits

[Conventional Commits](https://www.conventionalcommits.org), in English, small and focused.

```text
<type>(<scope>): <imperative summary, lowercase, ≤ 72 chars>

<why, when it is not obvious>

Refs: S16
```

| Part | Values |
| --- | --- |
| `type` | `feat` · `fix` · `refactor` · `test` · `docs` · `chore` · `ci` · `perf` · `build` |
| `scope` | `api` · `web` · `admin` · `db` · `contracts` · `ai` · `docs` · `ci` — optionally with the module: `api/exercises`, `web/player` |

Examples: `feat(api/exercises): queue grading when an attempt is submitted` · `fix(web/player): keep the timer running after a tab switch` · `docs(ai): describe the golden-set runner`.

Commits made with an AI agent end with the agent's attribution line. Never rewrite history of `dev` or `main`; never force-push them.

## 4. Pull requests

- **One PR per spec** into `dev`, titled `S16 — Exercise engine`. Small branches (`fix/`, `docs/`, `chore/`) also go through a PR.
- The body follows `.github/pull_request_template.md`: summary, link to the spec, evidence per acceptance criterion, Definition of Done checklist, screenshots (desktop and mobile) for frontend work.
- Required before merging: CI green, the spec's close-out written, the user's approval.
- Merge method: **Create a merge commit** (the same as `git merge --no-ff`: the spec's commits stay visible). Delete the branch after merging.
- Agents may commit on the spec branch during the work. **Pushing, opening a PR and merging only with the user's explicit OK.**

## 5. Releases

- When a milestone of the roadmap is stable ([`../project/roadmap.md`](../project/roadmap.md)), a release PR `dev → main` is opened and approved by the user.
- `main` is tagged `v0.<n>.0` (MVP) and the release notes are written from `CHANGELOG.md` ([`release-notes.md`](release-notes.md)). `v1.0.0` = public launch.

## 6. Branch protection (set up in S01)

`main` and `dev`: pull request required, CI checks required ([`ci.md`](ci.md)), no force-push, no deletion.

CI, Dependabot and the checks a PR must pass: [`ci.md`](ci.md). Release notes: [`release-notes.md`](release-notes.md).
