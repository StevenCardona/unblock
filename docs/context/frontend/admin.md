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
| Route groups | `(auth)` sign-in + TOTP setup/verify · `(panel)` with the sidebar filtered by role |
| Modules | `auth`, `dashboard`, `users`, `content` (split by feature: worlds, stages, guides, templates, scenarios, can-do, concepts, glossary, tips, error-categories, onboarding, gamification, notification-templates, legal), `ai` (routes, prompts, golden sets, review queue, usage), `plans`, `settings`, `audit` |
| Tables | shadcn data-table pattern (TanStack Table) with server-side paging, sorting and filters from the URL (nuqs) |
| Charts | shadcn charts (Recharts) |
| Personal data | Arrives already masked by the API for roles that must not see it; the UI never unmasks |
| Dangerous actions | Confirm dialog; reason field when the KB asks (audio access, gem adjustments); audit entry visible after |
| Port / domain | `3003` locally; own subdomain in production (D-24) |

## Credentials (`apps/admin/.env.local`)

`API_URL` (server only) · `NEXT_PUBLIC_SENTRY_DSN` · `NEXT_PUBLIC_POSTHOG_KEY` · `NEXT_PUBLIC_POSTHOG_HOST`. No secrets.

## Why a separate app (D-24)

Isolation of a powerful surface (own subdomain, cookies, CSP), smaller learner bundle, independent deploys. Web and admin do not share a UI package: a small duplication (HTTP clients, a few components) is cheaper than a shared package. Propose `packages/ui` only if duplication becomes real.

Admin skills (data tables, charts) are installed in `apps/admin/.claude/skills/` when S38 starts ([`../tooling.md`](../tooling.md)).
