# Documentation

How docs stay short, true and in one place. Bad docs are worse than none: a wrong doc sends people and agents down the wrong path.

---

## 1. Who owns what

| Information | Owner (the only place it is written) |
| --- | --- |
| Product facts: rules, numbers, screens, copy tone (Spanish) | [`../knowledge-base/`](../knowledge-base/README.md) |
| Why a technical or product choice was made | [`../decisions.md`](../decisions.md) (one row, never edited; superseded by a new row) |
| How code is written | `engineering/` (this folder) |
| Where code goes in each area, and how it works | [`../backend/`](../backend/README.md), [`../frontend/`](../frontend/README.md), [`../ai/`](../ai/README.md) |
| Tables and columns | [`../data-model.md`](../data-model.md) |
| Security baseline | [`../security.md`](../security.md) |
| Git, CI, environments, releases | [`../delivery/`](../delivery/version-control.md) |
| Roadmap, SaaS readiness, operations, diagrams | [`../project/`](../project/README.md) |
| What to build and in which order | [`../../specs/`](../../specs/README.md) |
| API endpoints and their shapes | **The code**: `packages/contracts` + the generated OpenAPI in Scalar (`/docs`). No hand-written API reference |
| Access rules per endpoint group and per screen | [`../backend/api-access.md`](../backend/api-access.md), [`../frontend/feature-access.md`](../frontend/feature-access.md) |
| SEO of every route | [`../frontend/seo-registry.md`](../frontend/seo-registry.md) |
| What shipped in each release | `CHANGELOG.md` at the repo root ([`../delivery/release-notes.md`](../delivery/release-notes.md)) |

Rule: **update the owner, link from elsewhere.** Never copy a fact into a second doc; a copy goes stale.

## 2. Writing docs

- English for technical docs, specs and code; Spanish for the knowledge base.
- Short sentences, tables over prose, examples over theory. A doc file stays under ~200 lines; past that it splits by topic.
- Every doc starts with one line saying what it owns and links to its neighbours.
- Mark unknowns, never guess: `[por confirmar]` in the KB, `[S08]` (the spec that settles it) in technical docs.
- Diagrams are Mermaid inside markdown (rendered by GitHub; `design-doc-mermaid` skill). No images of diagrams that cannot be edited.

## 3. Keeping docs true

- A spec that changes behaviour updates the owning doc **in the same PR** (Definition of Done). The PR template asks "Docs updated?".
- A spec that adds or changes a route updates the SEO registry; one that adds an endpoint group or a gated feature updates the access docs.
- The close-out of each spec lists the docs it touched.
- When code and docs disagree, the code is checked against the KB: if the code is wrong, fix the code; if the doc is stale, fix the doc in the same PR.

## 4. Docs inside the code

| Where | What |
| --- | --- |
| JSDoc (1–2 lines) | Every exported use case, rule, non-obvious repository method, hook and util: what it does and the KB section |
| Module `README.md` | Only for a non-obvious flow: what it does, the main flow, where its rules live. Candidates: api `assessment`, `exercises`, `plan`, `progress`, `notifications`; web `player` |
| Contracts | `.describe()` / `.meta()` on Zod fields whose meaning is not obvious → appears in OpenAPI |
| Comments | Why, never what ([`clean-code.md`](clean-code.md) §3) |

## 5. Decisions (ADR-lite)

`decisions.md` is our architecture decision record: one row per decision with date, decision, why and where it is detailed. A spec that makes a non-obvious choice adds a row. Changing a decision = a new row that says "supersedes D-xx"; the old row is never edited, so the history of why stays readable.
