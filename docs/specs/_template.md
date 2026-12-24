# S{NN} — {Title}

| Field | Value |
| --- | --- |
| Status | Draft · Ready · In progress · Done |
| Milestone | M{n} — {name} ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · web · admin · ai · docs (only those touched) |
| Branch | `spec/s{nn}-{slug}` |
| Depends on | S{xx} |
| Product (KB) | KB {nn} §{x} — the sections this spec implements |
| Read first | Area docs this spec follows (e.g. `backend/http.md`, `frontend/routing-and-rendering.md`) |

## Goal

Two to four lines: what a person can do or check when this spec is done.

## Scope

**In:**

- …

**Out (and where it goes):**

- … → S{xx} / backlog

## Product rules

The KB facts this spec implements, short, each with its source. Numbers are initial values from `app_settings`. Anything missing → `[por confirmar]` and asked before `Ready`.

- … (KB {nn} §{x})

## Design

Only the subsections this spec needs.

### API

| Method + path | Access | Prerequisites | Entitlement | Rate | Does |
| --- | --- | --- | --- | --- | --- |

### Data

New tables or columns (shape from [`data-model.md`](../context/data-model.md)), seeds, settings keys.

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |

### Jobs · AI

Job definitions, capabilities, prompts, fake outputs.

## Decisions

Only choices that are not obvious, with a one-line reason. Important ones also go to [`decisions.md`](../context/decisions.md).

## Tasks

Ordered; each task is small enough for one commit or a few.

1. [ ] …

## Acceptance criteria

Each criterion says **how it is verified** (command, test, screen, query).

- [ ] AC1 — … · *verify:* …

## Docs to update

- [ ] … (data-model, api-access, feature-access, seo-registry, modules, jobs, decisions, KB, CHANGELOG)

## Open questions

Facts or choices to settle with the user before `Ready`. Empty when Ready.

## Follow-ups

Ideas found during the work that are out of scope (→ a later spec or the phase 2 backlog).

## Close-out

Date · summary · evidence per AC · deviations from the spec · docs touched · simplicity check (nothing unrequested was added).
