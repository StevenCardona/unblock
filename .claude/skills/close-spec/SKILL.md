---
name: close-spec
description: Close a spec of Unblock — run the Definition of Done, verify every acceptance criterion against the running system, write the close-out, update the specs README and CHANGELOG, and prepare the PR text. Use when the user types /close-spec S<NN>.
argument-hint: S<NN>
disable-model-invocation: true
---

# /close-spec $ARGUMENTS

Follow the Definition of Done of [`AGENTS.md`](../../../AGENTS.md) §8. Reply to the user in Spanish. A spec is not `Done` while one criterion is unverified: report what failed and stop.

1. **Checks.** Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm audit --audit-level=high`. Report each result with its output when it fails.
2. **Acceptance criteria.** Verify each AC the way the spec says, against the running apps (start them in the background, stop them after). Frontend: desktop and mobile width, es and en. Keep the evidence (command output, query, screenshot path).
3. **Spec checklists.** Tests of `engineering/testing.md` §3 for what was added; security checklist of `security.md` §6 for new routes, uploads or AI calls; SEO registry and access docs rows for routes, endpoint groups or gated features touched; *Docs to update* of the spec.
4. **Simplicity check.** Review the diff against `dev` (plugin `pr-review-toolkit` if enabled): anything nobody asked for, or that could be simpler and still correct? List it for the user instead of keeping it silently.
5. **Write the close-out** in the spec: date, summary, evidence per AC, deviations, docs touched, simplicity check. Leftover ideas go to *Follow-ups* or the phase 2 backlog.
6. **Status.** Spec → `Done` in the spec file and the specs README; one line in `CHANGELOG.md` under `Unreleased` (skill `writing-changelogs`); commit on the spec branch.
7. **PR text.** Draft the PR body following `.github/pull_request_template.md` (title `S<NN> — <Title>`). Then **ask** the user before pushing and opening the PR into `dev`; merging also needs their approval ([`version-control.md`](../../../docs/context/delivery/version-control.md) §4).
