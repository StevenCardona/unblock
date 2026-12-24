# Release notes and changelog

How we record what shipped. Two audiences: the team (what changed technically) and, later, learners (what is new for them).

---

## 1. `CHANGELOG.md` (repo root, created in S01)

- Format: [Keep a Changelog](https://keepachangelog.com) with an `## [Unreleased]` section at the top and one section per release (`## [0.3.0] — 2027-02-10`).
- Groups: **Added**, **Changed**, **Fixed**, **Removed**, **Security**.
- **Each spec adds its lines to `Unreleased` in its own PR**, written for a reader who did not see the work: what a learner or admin can now do, not file names. One line per outcome, with the spec id.

```markdown
## [Unreleased]
### Added
- Learners can sign up with Google or email and confirm their email with a 6-digit code (S10, S11).
```

- The `writing-changelogs` skill helps write entries; commits stay Conventional Commits, but the changelog is written by hand from the outcomes (commit lists are not release notes).

## 2. Releasing

1. When a roadmap milestone is stable ([`../project/roadmap.md`](../project/roadmap.md)), rename `Unreleased` to the version and date.
2. Release PR `dev → main` approved by the user ([`version-control.md`](version-control.md) §5).
3. Tag `v0.<n>.0` on `main`; create the GitHub release with the changelog section as its body.
4. From S47 on, the deploy steps of [`deployment.md`](deployment.md) §6 follow.

## 3. Learner-facing "what's new" (mapped)

Not in the MVP. When the product is public, a short in-app or email note per release can be drafted from the **Added** and **Changed** lines, in es and en with the KB tone. Needs the user's OK and a spec.
