# Changelog

What shipped in Unblock, newest first. Format: [Keep a Changelog](https://keepachangelog.com). Rules: [`release-notes.md`](docs/context/delivery/release-notes.md).

## [Unreleased]

### Added

- The team has its own panel on port 3003. People enter with email, password and the code of an authenticator app, and see only the sections of their role. Super admins invite others, change roles and take access away, and an audit page shows who changed what, with the values before and after. The first super admin is created with `pnpm --filter @unblock/api admin:create-first <email> <name>` (S38).
- After the questions, people see their map: the 10 work worlds of their season, ordered by their goals, with their character next to the first one. Each world has a page with its guide, its 5 stages and its final challenge. Everything stays locked until the placement test, which is not available yet (S15).
- Every pull request runs an end-to-end test from the welcome page to the map, and `pnpm --filter @unblock/web e2e` runs it locally (S15).
- People create their character as the last question after signing up, and change it later from the user menu (`/avatar`): face, hair, clothes, accessories and background, or a random one (S14).
- After signing up, people answer 14 short questions about their work and their English before reaching the map, in Spanish or English. Closing halfway loses nothing: they continue at the same question. The app is only for people over 18; a younger person sees a friendly message and the account is blocked (S13).
- The API knows what each person's plan includes and how much they have used: `GET /api/me/entitlements`. Today everyone has the plan `free`, with everything included (S12).
- People can create an account, confirm it with the code that arrives by email, sign in, recover their password and sign out, in Spanish and English. The terms (`/terms`) and the privacy policy (`/privacy`) have public pages, still with draft texts. The map now asks for a session (S11).
- The API has accounts with email and password: a 6-digit code confirms the email and is asked again at every sign-in, unless the device is remembered for 30 days. Five wrong passwords or codes lock the email for 15 minutes, leaked passwords are refused, and a password reset closes every session. The sign-up records the legal consents. The API now needs the keys `WEB_ORIGIN`, `ADMIN_ORIGIN`, `BETTER_AUTH_SECRET` and `EMAIL_TRANSPORT` in its env file (S10).
- The web can be installed as an app on a computer, and shows a friendly screen when there is no internet. From the second visit it suggests installing, with the steps for iPhone and iPad (S09).
- The web app runs on port 3002 with a public welcome page in Spanish (`/`) and English (`/en`), ready for search engines and link previews. The sign-up and sign-in buttons lead to a "not found" page until those screens exist (S08).
- The product has its visual system ready for the first screens: app icons, link-preview background, the 10 world guides, brand voice, and rules for motion and colour (S06).
- The API can grade written answers and generate exercises with AI. Groq answers first and Gemini takes over when it fails; every call is recorded with its cost, and each learner has a usage limit. No screen or endpoint uses it yet (S04).
- `pnpm --filter @unblock/api ai:evaluate` and `ai:sample-exercises` measure a model before it is chosen (S04).
- The API reads its configurable numbers from the database, starting with the rate-limit maximums; a change applies within 60 seconds and needs no deploy (S03).
- A worker process runs background jobs, and `GET /health` answers 503 when the database is unreachable (S03).
- `pnpm db:generate`, `db:migrate` and `db:seed` manage the database; the last two refuse any server but Neon `dev` (S03).
- The team can install, lint, type-check, test and build the monorepo with one command each, and every pull request runs the same checks plus a dependency audit (S01).
- The API runs on port 5446 with `GET /health`, one error format, access and rate-limit checks on every endpoint, and a generated API reference at `/docs` in development (S02).
- API and frontends share one definition of the error response and its global codes in `@unblock/contracts` (S01).
