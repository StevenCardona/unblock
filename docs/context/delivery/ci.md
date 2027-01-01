# Continuous integration

What runs on every pull request, and how dependencies stay current. Set up in S01; e2e added in S15. Git and PR rules: [`version-control.md`](version-control.md).

---

## 1. Workflow `.github/workflows/ci.yml`

Runs on every pull request into `dev` or `main` and on push to them. Concurrency per branch (a new push cancels the previous run).

| Job | Steps | Blocks merge |
| --- | --- | --- |
| `quality` | checkout → `pnpm/setup` (pnpm from `packageManager`, Node from `.nvmrc`, store cached) → `pnpm install --frozen-lockfile` → `pnpm lint` → `pnpm typecheck` → `pnpm test` → `pnpm build` (Turborepo runs only what changed, with its cache) | yes |
| `audit` | `pnpm audit --audit-level=high` | yes |
| `e2e` | Postgres service with pgvector → migrations and seeds → API (`AI_FAKE=true`, console email) and web (production build) → Playwright, which builds and starts both apps; on a failure, the HTML report, the traces and the API log are uploaded as artifacts | yes |

**CI needs no secrets:** tests use PGlite and the fake AI adapter; e2e uses a throwaway Postgres container. Production secrets never exist in CI until a deploy workflow is added (S47).

## 2. Pull request template

`.github/pull_request_template.md`:

- Summary and link to the spec
- Evidence per acceptance criterion (commands, screenshots desktop + mobile for UI)
- Definition of Done checklist (AGENTS.md §8)
- Docs updated? (owning doc, SEO registry, access docs, data model, decisions)
- Anything unrequested added? (golden rule)

## 3. Required checks

Branch protection on `main` and `dev` requires `quality` and `audit` (and `e2e` once it exists) to pass, for administrators too. GitHub requires 0 approvals because nobody can approve their own PR; the user's OK is given before merging (D-66). Merge method: merge commit.

## 4. Dependabot

`.github/dependabot.yml`: weekly, grouped minor + patch updates for npm (the workspace) and GitHub Actions; security updates immediately. Dependabot reads its config from the default branch and opens security PRs there, which is why `dev` is the default branch (D-66). Each update is a normal PR into `dev`: CI must pass; majors are reviewed by hand ([`../engineering/dependencies.md`](../engineering/dependencies.md) §5).

## 5. Later (mapped, not built)

| Item | When |
| --- | --- |
| Deploy workflow (build once, migrate, deploy api/worker/web/admin) | S47, with the chosen host |
| Preview deployments per PR for web/admin | S47 if the host supports it |
| Lighthouse CI on public pages | S45 if manual checks prove insufficient |
| CodeQL / secret scanning | S46 (GitHub's free features for public repos are checked then) |
