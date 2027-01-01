# S11 — Sign-up and sign-in screens

| Field | Value |
| --- | --- |
| Status | Done |
| Milestone | M2 — First visit ([roadmap](../context/project/roadmap.md)) |
| Areas | web · api |
| Branch | `spec/s11-auth-screens` |
| Depends on | S08, S10 |
| Product (KB) | KB 02 §1–§4; KB 16 §4 screens 1–6; KB 13 §2; KB 16 §8 (legal pages) |
| Read first | [`frontend/routing-and-rendering.md`](../context/frontend/routing-and-rendering.md) §6, [`frontend/data-and-state.md`](../context/frontend/data-and-state.md) §2, §5, [`frontend/seo.md`](../context/frontend/seo.md) |

## Goal

A visitor lands on the welcome page, creates an account with email, confirms the code, signs in with the second factor and recovers a password — in Spanish or English, on desktop and mobile. Session guards send people to the right place. The legal pages are public and indexable.

## Scope

**In:**

- API: an email that says "you already have an account" when someone signs up with an email that has one.
- User menu in the slot of the app's top bar (`AppShell`, built in S08) with the sign-out action; the small banner on `/` that suggests `/en` to an English browser (i18n.md §1).
- Final welcome copy and CTAs ("Crear cuenta con correo", "Ya tengo cuenta"); links to the legal pages in the footer.
- Screens: sign-up, verify email, sign-in, second factor (email code), forgot password (email → code → new password), sign-out action.
- Legal pages `/terms`, `/privacy` (and `/en/...`) rendering the current legal documents from the API, cached.
- `proxy.ts` session redirects (UX); product layouts reading `GET /api/me` on the server and redirecting (no session → `/sign-in`; signed-in on auth pages → `/map`; onboarding pending → `/onboarding` once S13 exists).
- Error codes → friendly messages es/en; form errors from `request.invalid`.
- `useMe()` in the profile module.

**Out (and where it goes):**

- Google sign-in (API, button and consent step) → S48, when its OAuth client exists. Until then no screen shows the button.
- Onboarding screen → S13 · TOTP: setup, its links in the second factor and the offer after confirming the email → S35.
- Attempts left and a countdown of the lockout: the API does not tell them.

## Product rules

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

- Legal page paths (`/terms`, `/privacy`), the welcome copy, `react-markdown` for the legal texts and Google as its own spec: approved by the user on 2026-12-31 (D-84).

## Tasks

1. [x] API: "you already have an account" email, with its test.
2. [x] Better Auth React client (`lib/authClient.ts`); `useMe`.
3. [x] Auth screens with react-hook-form + contract-compatible validation; error mapping.
4. [x] Legal pages with cached data, metadata, sitemap entries, own OG image.
5. [x] Guards: `proxy.ts` + server checks in product layouts; sign-out.
6. [x] Messages es/en (metadata included); SEO registry rows.
7. [x] Component tests for forms (validation, error states); metadata tests for public pages.
8. [x] Manual check in both languages, desktop and mobile, against the running API.
9. [x] Close-out.

## Acceptance criteria

- [x] AC1 — Sign-up with email → code → signed in, end to end in the browser · *verify:* manual + screenshots.
- [x] AC2 — Signing up with an email that has an account shows the same screen as a new one, and its owner gets the email that says so · *verify:* test + manual.
- [x] AC3 — Password sign-in asks for the email code; wrong code shows the friendly message; lockout message after 5 tries · *verify:* manual.
- [x] AC4 — Forgot password flow completes and shows the same message for unknown emails · *verify:* manual.
- [x] AC5 — Visiting `/map` without a session lands on `/sign-in`; visiting `/sign-in` with a session lands on `/map` · *verify:* manual.
- [x] AC6 — Legal pages are indexable in es/en with canonical + hreflang and appear in the sitemap; auth pages are `noindex` · *verify:* view source + sitemap.
- [x] AC7 — Every screen matches its S07 wireframe at 360 px and desktop, keyboard-only usable · *verify:* screenshots.

## Docs to update

- [x] `seo-registry.md` · `feature-access.md` §4 · KB 16 §8 (legal paths) · CHANGELOG.

## Open questions

None.

## Follow-ups

- Final legal texts: the index of the document and, if they have tables, `remark-gfm`. The drafts need neither.
- The blocked screen says "write to us" and has no address yet: the support channel is decided before S47 ([`saas-readiness.md`](../context/project/saas-readiness.md)).
- Until S15, a production build opens "Esta página no existe" after signing in, because the map does not exist.

## Close-out

Closed on 2027-01-01. The manual check ran in Chrome against the built API, the Neon `dev` branch and console emails.

| AC | Evidence (2027-01-01) |
| --- | --- |
| AC1 | Sign-up → code → `/map` with the session open; empty form, short code, wrong code and leaked password show their message |
| AC2 | `auth.routes.test.ts`; manual: same `/verify` screen, and the email "Ya tienes una cuenta" |
| AC3 | Wrong password, code by email, remembered device that skips it, and the lockout message after 5 wrong codes |
| AC4 | Same message for an unknown and a known email; a wrong code goes back to its step; the password changed and the notice was sent |
| AC5 | `/map` without a session → `/sign-in`; `/sign-in` with a session → `/map`; an old cookie ends in `/sign-in` without a loop |
| AC6 | Production build: canonical, hreflang, `index, follow`, preview image and `WebPage` on the four legal addresses, all in the sitemap; auth pages are `noindex` |
| AC7 | No overflow at 360, 768, 1024 and 1440 px; every control reached with Tab in order; screenshots compared with the wireframes |

Lighthouse on `/terms` and `/sign-up`: accessibility 100. Performance of `/terms` was 90 and 96 in two runs. Locally, the SEO score fails only on `is-crawlable`, because `robots.txt` blocks any site that is not published, and on the description that `/sign-up`, not indexable, does not need.

**Deviations from the wireframes:**

- "Recordar este dispositivo" is only on the code screen, where it applies, and not also on the sign-in form.
- The streak card next to the sign-in form waits for streaks (S27).
- The lockout is a message in the form, not a screen with a countdown.
- The version of a legal text is next to the text, not in the header, which is drawn before the API answers.

**Simplicity check:** the packages added are in the planned list, plus `react-markdown`, approved for the legal texts, and `jsdom` and `user-event`, which the form tests need. The code field is one real input under six drawn boxes, without a package.
