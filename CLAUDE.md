# CLAUDE.md

@AGENTS.md

## Claude Code specifics

- **Golden rule first (AGENTS.md §1):** simple, clean, professional. Never add files, abstractions, packages or features that were not asked for — propose them instead.
- When starting a spec: read AGENTS.md §3, then show a short plan (tasks + files to create) and wait for the user's OK.
- Before merging into `dev`: show what was done and the acceptance evidence, and ask.
- Reply to the user in Spanish; code, specs, commits and technical docs in English (the knowledge base stays in Spanish).
- Product facts only from `docs/context/knowledge-base/`. If a fact is missing, mark it `[por confirmar]` and ask; never invent thresholds, prices or rules.
- Verify against the running apps, not only tests: run the API and web in the background, stop them when done. Throwaway scripts go in the scratchpad; reusable checks (golden sets, rule fixtures, end-to-end scripts) go in the repo.
- Scripts read credentials from the project env file (`apps/api/.env`, `packages/db/.env`, `apps/web/.env.local`, `apps/admin/.env.local`); never print, echo or commit them (AI keys, Better Auth secret, Google client, R2, Resend, VAPID).
- Free AI tiers change often: before relying on a limit or a price, check it and write the date you checked it.
- Neon: work only on the `dev` branch; never write to production without the user's OK.
- Code style and structure: follow `docs/context/engineering/` and the area docs (`backend/`, `frontend/`, `ai/`) on every change. If a case is not covered, propose the rule and add it there once the user agrees.
- Git: commit on the spec branch as you go; push, open a PR, merge or touch `main` only after asking ([`docs/context/delivery/version-control.md`](docs/context/delivery/version-control.md)).
- Skills: use the root skills plus those of the app you are working in (`apps/api/.claude/skills/`, `apps/web/.claude/skills/`) without being asked ([`docs/context/tooling.md`](docs/context/tooling.md)).
