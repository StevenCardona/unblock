# S11 — Sign-up and sign-in screens

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M2 — First visit ([roadmap](../context/project/roadmap.md)) |
| Areas | web · api |
| Branch | `spec/s11-auth-screens` |
| Depends on | S08, S10 |
| Product (KB) | KB 02 §1–§4; KB 16 §4 screens 1–6; KB 13 §2; KB 16 §8 (legal pages) |
| Read first | [`frontend/routing-and-rendering.md`](../context/frontend/routing-and-rendering.md) §6, [`frontend/data-and-state.md`](../context/frontend/data-and-state.md) §2, §5, [`frontend/seo.md`](../context/frontend/seo.md) |

## Goal

A visitor lands on the welcome page, continues with Google (the most visible option) or creates an account with email, confirms the code, signs in with the second factor and recovers a password — in Spanish or English, on desktop and mobile. Session guards send people to the right place. The legal pages are public and indexable.

## Scope

**In:**

- Google in the API, moved from S10 (D-83): social provider and its endpoints in `auth.routes.ts`, env keys, linking with an email account of the same verified address, and the consents that Google cannot carry: a mandatory step after it returns (KB 02 §2.1).
- User menu in the slot of the app's top bar (`AppShell`, built in S08) with the sign-out action; the small banner on `/` that suggests `/en` to an English browser (i18n.md §1).
- Final welcome copy and CTAs ("Continuar con Google" first, "Crear cuenta con correo", "Ya tengo cuenta").
- Screens: sign-up, verify email, sign-in, second factor (email code; TOTP and recovery-code links shown only when the account has TOTP), forgot password (email → code → new password), sign-out action.
- Legal pages `/terms`, `/privacy` (and `/en/...`) rendering the current legal documents from the API, cached.
- `proxy.ts` session redirects (UX); product layouts reading `GET /api/me` on the server and redirecting (no session → `/sign-in`; signed-in on auth pages → `/map`; onboarding pending → `/onboarding` once S13 exists).
- Error codes → friendly messages es/en; form errors from `request.invalid`.
- `useMe()` in the profile module.

**Out (and where it goes):**

- Onboarding screen → S13 · TOTP setup → S35.

## Product rules

- Google button big and first; separator "o con tu correo" (KB 02 §1, KB 16 §4 #2).
- Sign-up form: email, password + confirmation, terms/policy checkboxes and "Soy mayor de 18 años" (KB 02 §2.2, KB 13 §2); strength indicator.
- Code screen: 6 digits, resend after 60 s (KB 02 §2.2).
- Same message on reset whether or not the email exists (KB 02 §4).
- Tone of KB 16 §7; short sentences.

## Design

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/`, `/en` | (S08) + final copy | `WelcomeScreen` sections | `/` |
| `/terms`, `/privacy` (+ `/en`) | Metadata, cached fetch of the legal document (`'use cache'`), JSON-LD `WebPage` | `LegalDocumentScreen` (server) | legal rows |
| `/sign-up` | Metadata (`noindex, follow`) | `SignUpScreen` | `/sign-up` |
| `/verify` | Metadata (`noindex`) | `VerifyEmailScreen` | `/verify` |
| `/sign-in` | Metadata (`noindex, follow`) | `SignInScreen` | `/sign-in` |
| `/sign-in/verify` | Metadata (`noindex`) | `SecondFactorScreen` | `/sign-in/verify` |
| `/forgot-password` | Metadata (`noindex`) | `ForgotPasswordScreen` | `/forgot-password` |

Legal documents are rendered as a restricted markdown subset with a safe renderer (no raw HTML), per security.md.

## Decisions

- Legal page paths (`/terms`, `/privacy`) confirmed with the user (KB 16 §8 `[por confirmar en S11]`).

## Tasks

1. [ ] Confirm legal paths and welcome copy with the user.
   - API: Google provider, account linking and the consent step, with tests (`registerLearner` expects the sign-up details, which Google does not send).
2. [ ] Better Auth React client (`lib/authClient.ts`); `useMe`.
3. [ ] Auth screens with react-hook-form + contract-compatible validation; error mapping.
4. [ ] Legal pages with cached data, metadata, sitemap entries, OG default.
5. [ ] Guards: `proxy.ts` + server checks in product layouts; sign-out.
6. [ ] Messages es/en (metadata included); SEO registry rows.
7. [ ] Component tests for forms (validation, error states); metadata tests for public pages.
8. [ ] Manual check in both languages, desktop and mobile, against the running API (Google included).
9. [ ] Close-out.

## Acceptance criteria

- [ ] AC1 — Sign-up with email → code → signed in, end to end in the browser · *verify:* manual + screenshots.
- [ ] AC2 — Google sign-in works from the welcome page and the sign-in page, asks for no extra code, does not continue without the consents, and links to the account that already has that email · *verify:* tests + manual with a test Google account.
- [ ] AC3 — Password sign-in asks for the email code; wrong code shows the friendly message; lockout message after 5 tries · *verify:* manual.
- [ ] AC4 — Forgot password flow completes and shows the same message for unknown emails · *verify:* manual.
- [ ] AC5 — Visiting `/map` without a session lands on `/sign-in`; visiting `/sign-in` with a session lands on `/map` · *verify:* manual.
- [ ] AC6 — Legal pages are indexable in es/en with canonical + hreflang and appear in the sitemap; auth pages are `noindex` · *verify:* view source + sitemap.
- [ ] AC7 — Every screen matches its S07 wireframe at 360 px and desktop, keyboard-only usable · *verify:* screenshots.

## Docs to update

- [ ] `seo-registry.md` · `feature-access.md` §4 · KB 16 §8 (legal paths) · CHANGELOG.

## Open questions

- Final welcome copy approval; legal page paths.
- Google OAuth client, which the user creates ([`pending.md`](../context/project/pending.md)).

## Follow-ups

## Close-out
