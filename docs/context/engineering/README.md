# Engineering — how code is written

Rules for every app and package of Unblock. Where code goes is in the area docs ([`../backend/`](../backend/README.md), [`../frontend/`](../frontend/README.md), [`../ai/`](../ai/README.md)); this folder says **how** it is written. Process and golden rule: [`../../../AGENTS.md`](../../../AGENTS.md).

Unblock will be large: ~16 API modules, two Next.js apps, ~25 learner screens, ~15 admin screens, 10+ exercise types. These rules exist so that anyone — a person or an agent — finds any piece in seconds, reads it without effort, adds a feature without asking where it goes, and removes one without breaking others. **They are fixed from the first commit:** changing them later on a large codebase would be a rewrite, so a rule changes only through a new row in [`../decisions.md`](../decisions.md) with the user's OK.

| File | Owns |
| --- | --- |
| [`clean-code.md`](clean-code.md) | Readability, functions, comments, errors, abstraction limits |
| [`naming.md`](naming.md) | Names of identifiers, files, folders, routes, codes, keys |
| [`typescript.md`](typescript.md) | Compiler flags, type rules, imports, dates |
| [`code-quality.md`](code-quality.md) | ESLint, Prettier, import boundaries, what CI enforces |
| [`dependencies.md`](dependencies.md) | pnpm, versions, catalogs, how a package gets in (or not), audit |
| [`testing.md`](testing.md) | Test kinds, tools, where tests live, what every spec must test |
| [`documentation.md`](documentation.md) | Which doc owns what, how docs and comments are kept alive |

## The five principles

1. **Readable beats clever.** Code is read far more often than written. A new reader must understand a file without asking.
2. **Build only what was asked.** No feature, layer, package or option "for later" (AGENTS.md §1). Later is a spec.
3. **One way to do each thing.** One HTTP client, one error shape, one route helper, one place for settings, one folder layout per module. A second way is a bug in the docs.
4. **The tooling enforces the rules.** Strict TypeScript, ESLint with import boundaries and CI make most rules impossible to break by accident. A rule that can be checked by a machine is checked by a machine.
5. **Every rule has its why.** Each folder doc explains why a choice was made and what was rejected, so nobody re-opens a settled question without new information.

## Before committing (all apps)

- [ ] Names from the glossary; no banned names ([`naming.md`](naming.md))
- [ ] No one-liners hiding steps; braces always; no nested ternaries ([`clean-code.md`](clean-code.md))
- [ ] One public thing per file; no catch-all files; no barrels
- [ ] JSDoc and KB citations where [`documentation.md`](documentation.md) asks
- [ ] Tests next to what changed ([`testing.md`](testing.md))
- [ ] `pnpm lint` (0 warnings) · `pnpm typecheck` · `pnpm test` green
- [ ] No user-visible text in code, no hex colours, no configurable number as a literal, no secret anywhere
