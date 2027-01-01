# S48 — Google sign-in

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M2 — First visit ([roadmap](../context/project/roadmap.md)) |
| Areas | web · api |
| Branch | `spec/s48-google-sign-in` |
| Depends on | S11, and the Google OAuth client of [`pending.md`](../context/project/pending.md) |
| Product (KB) | KB 02 §1, §2.1, §2.3, §3; KB 13 §2; KB 16 §4 screens 1, 2 and 4 |
| Read first | [`backend/auth.md`](../context/backend/auth.md), [`frontend/routing-and-rendering.md`](../context/frontend/routing-and-rendering.md) §6 |

## Goal

A visitor continues with Google from the welcome, sign-up and sign-in pages, where it becomes the most visible option. Taken out of S11 because its OAuth client does not exist yet (D-84). It is done as soon as the client exists, and before S47.

## Scope

**In:**

- API: Google provider and its endpoints in `auth.routes.ts`, env keys, and linking with the email account of the same verified address.
- The consents that Google cannot carry: a mandatory step after it returns (wireframe 05, view 4). `registerLearner` expects the sign-up details, which Google does not send.
- "Continuar con Google" first and big on the three pages, with the separator "o con tu correo".

**Out (and where it goes):**

- TOTP after Google → S35.

## Acceptance criteria

- [ ] AC1 — Google sign-in works from the welcome, sign-up and sign-in pages and asks for no extra code · *verify:* manual with a test Google account.
- [ ] AC2 — A new account does not continue without the three consents · *verify:* tests + manual.
- [ ] AC3 — Google with an email that has an account links to it: one account, two ways in · *verify:* test.

## Open questions

- Google OAuth client, which the user creates ([`pending.md`](../context/project/pending.md)).
