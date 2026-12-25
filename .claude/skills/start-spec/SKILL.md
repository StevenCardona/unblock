---
name: start-spec
description: Start a spec of Unblock — check it is Ready, create its branch from dev, set it In progress, read the context of AGENTS.md §3 and propose a short plan. Use when the user types /start-spec S<NN>.
argument-hint: S<NN>
disable-model-invocation: true
---

# /start-spec $ARGUMENTS

Follow [`AGENTS.md`](../../../AGENTS.md) §3 and §5. Reply to the user in Spanish.

1. **Find the spec.** `docs/specs/$ARGUMENTS-*.md` and its row in [`docs/specs/README.md`](../../../docs/specs/README.md). If another spec is already `In progress`, stop and say which one (one spec at a time).
2. **Check Ready.** Walk the Definition of Ready in the specs README: dependencies `Done`, no open `[por confirmar]` it depends on, *Open questions* empty, UI specs with approved wireframes. If it is still `Draft`, list what is missing and review it with the user; it moves to `Ready` only with the user's OK. Do not continue until it is `Ready`.
3. **Read the context** in the order of AGENTS.md §3: the KB files in *Product (KB)*, `docs/context/engineering/`, the area docs in *Read first*, `data-model.md` / `security.md` if tables, routes, uploads or AI calls change. Load the skills of [`tooling.md`](../../../docs/context/tooling.md) §4 that match the areas.
4. **Branch.** `git status` must be clean. `git checkout dev && git pull && git checkout -b spec/s<nn>-<slug>` (the branch named in the spec). Only for S01, while `dev` does not exist yet: branch from `main`.
5. **Set `In progress`** in the spec file and in the specs README row; commit `docs(specs): start S<NN>` on the branch.
6. **Propose the plan** and wait for the user's OK before writing code:
   - the spec's tasks in order, each with the files it creates or changes;
   - versions or limits to check first (context7 / npm, with the date);
   - anything that looks unrequested or over-built, and the simpler option (golden rule, AGENTS.md §1).
