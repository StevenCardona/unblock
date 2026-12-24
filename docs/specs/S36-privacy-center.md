# S36 — Privacy center

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M7 — Retention ([roadmap](../context/project/roadmap.md)) |
| Areas | api · db · contracts · web |
| Branch | `spec/s36-privacy-center` |
| Depends on | S35, S26 |
| Product (KB) | KB 13 §1–§6; KB 02 §7, §9 |
| Read first | [`security.md`](../context/security.md), [`backend/jobs.md`](../context/backend/jobs.md), [`backend/integrations.md`](../context/backend/integrations.md) (storage) |

## Goal

The learner exercises their data rights from the profile: see and delete what the app remembers, review and withdraw optional consents (model improvement opt-in, marketing), re-accept changed mandatory texts, download all their data (JSON + available audio by email within 48 h) and delete the account with a 14-day grace period. Retention and deletion jobs keep the KB promises.

## Scope

**In:**

- Table `data_requests` (kind `export` · `delete`, status, requested/completed at); consents already exist (S10/S17).
- Memories: list, delete one, delete all (S26 table).
- Consents: list current state; opt-in "Uso de mis textos y audios para mejorar los modelos" (unchecked by default) and marketing — grant/withdraw; card after the first week offering the opt-in; re-accept screen when a mandatory text version changes (blocks the app until accepted).
- Export: job `privacy.export` builds a JSON of the learner's data + zip of available audio, stores it privately, emails a short-lived link; status visible.
- Deletion: request (password or Google re-auth) → sign out everywhere → grace 14 days (signing in cancels) → job `privacy.delete_accounts` deletes personal data and audio, anonymises learning data; under-18 accounts (S13) deleted after 7 days by the same job.
- Retention jobs not yet covered: technical logs 30 days (log provider setting), `audit_log` 2 years, opt-in audio kept while consent lasts (S17 retention reads it).
- Web: Privacy section in settings — Mis datos (summary of what is stored), "Lo que la app sabe de mí", Consentimientos, Descargar mis datos, Borrar mi cuenta; re-accept screen.

**Out (and where it goes):**

- Admin handling of data requests and support exports → S39 · lawyer review of legal texts → S46 checklist.

## Product rules

- Data, consents, retention, sensitive data, rights, minors (KB 13 §1–§6).
- Account deletion flow with 14-day grace (KB 02 §9); minors blocked and deleted after 7 days (KB 02 §7).
- Requests recorded in `data_requests`; legal response times `[por confirmar con abogado]` (KB 13 §5).

## Design

### API

| Method + path | Access | Prerequisites | Rate | Does |
| --- | --- | --- | --- | --- |
| `GET /api/me/memories` | session | — | `reads` | Memories (type, text, source, date) |
| `DELETE /api/me/memories/:memoryId` | session | owner | `writes` | Deletes one |
| `DELETE /api/me/memories` | session | — | `writes` | Deletes all |
| `GET /api/me/consents` | session | — | `reads` | Current consents and pending re-accepts |
| `PUT /api/me/consents/:consentType` | session | optional type or re-accept | `writes` | Grants or withdraws (records version, IP, user agent) |
| `POST /api/me/data-exports` | session | no export in progress (`privacy.export_in_progress`) | `writes` | Starts an export |
| `GET /api/me/data-requests` | session | — | `reads` | Export/deletion status |
| `POST /api/me/account-deletion` | session | fresh re-auth (`auth.reauth_required`) | `auth` | Schedules deletion in 14 days, signs out everywhere |

Signing in during the grace period cancels the deletion (Better Auth hook) and shows a notice.

### Data

`data_requests` (data-model §11). Settings: grace days 14, minor deletion days 7, export link minutes, retention days.

### Jobs · AI

`privacy.export`, `privacy.delete_accounts`, `audit.retention`.

### Web

`/profile/settings` Privacy section; `/legal/accept` (re-accept, `noindex`).

## Decisions

- Anonymisation replaces the user id on learning rows with a random id per deleted account and drops every free-text field; recorded in `security.md`.

## Tasks

1. [ ] `data_requests` table + migration.
2. [ ] Memories and consents use cases + routes + tests (re-accept blocks the app: prerequisite `consent.reaccept_required` on product routes).
3. [ ] Export job (JSON + audio zip, private link, email) + tests.
4. [ ] Deletion request, grace cancel on sign-in, deletion job with anonymisation; minors path; tests with a fixed clock.
5. [ ] Retention jobs for audit log; opt-in audio exception in S17's retention.
6. [ ] Privacy section + re-accept screen + first-week opt-in card.
7. [ ] Close-out (security checklist §6 for the export link and deletion).

## Acceptance criteria

- [ ] AC1 — The learner can delete one or all memories and they are no longer used in prompts · *verify:* test + manual.
- [ ] AC2 — Withdrawing the opt-in stops keeping practice audio beyond 90 days · *verify:* job test.
- [ ] AC3 — A changed mandatory text version blocks the app until accepted · *verify:* test + manual.
- [ ] AC4 — Export arrives by email with JSON and available audio; the link expires · *verify:* manual (console email) + test.
- [ ] AC5 — Deletion: signing in within 14 days cancels it; after 14 days personal data and audio are gone and learning data is anonymised · *verify:* job test with a fixed clock.
- [ ] AC6 — Under-18 blocked accounts are deleted after 7 days · *verify:* job test.

## Docs to update

- [ ] `data-model.md` §11 · `api-access.md` · `jobs.md` · `security.md` (anonymisation) · CHANGELOG.

## Open questions

- Legal response times and final texts need a lawyer `[por confirmar con abogado]` (KB 13 §5) — not blocking the build.

## Follow-ups

## Close-out
