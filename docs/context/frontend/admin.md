# Frontend — `apps/admin`

The internal panel follows the same structure, rules and stack as `apps/web` ([`architecture.md`](architecture.md)), with these differences. Product: KB 11.

---

| Topic | Admin |
| --- | --- |
| Users | Team only; accounts created by a `super_admin`; email + password + **mandatory TOTP**; no Google (KB 11 §1) |
| Language | Spanish only (`messages/es.json`), no locale routing |
| Devices | Desktop first (laptop); mobile not optimised |
| SEO | Entire app `noindex, nofollow`; `robots.ts` disallows all; no sitemap |
| PWA | No |
| Addresses | `/sign-in` (every step of the sign-in, so neither the password nor the key of the app is stored) · `/forgot-password` (also creates the first password) · `/` · `/admins` · `/audit` |
| Route groups | `(auth)` sign-in with the authenticator app, password · `(panel)` with the sidebar filtered by role |
| Modules | `auth`, `admins` (the team), `dashboard`, `users`, `content` (split by feature: worlds, stages, guides, templates, scenarios, can-do, concepts, glossary, tips, error-categories, onboarding, gamification, notification-templates, legal), `ai` (routes, prompts, golden sets, review queue, usage), `plans`, `settings`, `audit` |
| Tables | shadcn data-table pattern (TanStack Table) with server-side paging, sorting and filters from the URL. nuqs arrives with the first list that has several filters |
| Charts | shadcn charts (Recharts) |
| Personal data | Arrives already masked by the API for roles that must not see it; the UI never unmasks |
| Times | In UTC, and the page says so |
| Dangerous actions | Confirm dialog; reason field when the KB asks (audio access, gem adjustments); audit entry visible after |
| Port / domain | `3003` locally; own subdomain in production (D-24) |

## Credentials (`apps/admin/.env.local`)

`API_URL` (server only). The public keys of Sentry and PostHog join with their specs (S47, S37). No secrets.

## Why a separate app (D-24)

Isolation of a powerful surface (own subdomain, cookies, CSP), smaller learner bundle, independent deploys. Web and admin do not share a UI package: a small duplication (HTTP clients, a few components) is cheaper than a shared package. Propose `packages/ui` only if duplication becomes real.

Skills: [`../tooling.md`](../tooling.md).
