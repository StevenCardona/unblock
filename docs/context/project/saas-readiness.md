# Project — SaaS readiness map

Everything a real software-as-a-service product needs beyond features, with its status. Most items are **mapped, not built**: the point is that nobody forgets them and each has a home. Status: `done` · `planned` (a spec covers it) · `mapped` (known, no spec yet; needs the user's OK) · `n/a now`.

| Area | Capability | Status | Where / spec |
| --- | --- | --- | --- |
| **Product** | Product truth and glossary | done | KB |
| | Roadmap and MVP exit criteria | done | [`roadmap.md`](roadmap.md) |
| | In-app feedback (👍/👎 on exercises) | planned | S17, S42 |
| | Learner support channel (email address, help page) | mapped | Decide before S47 |
| **Accounts** | Sign-up, sign-in, 2FA, recovery, sessions | planned | S10, S11, S35 |
| | Roles and admin access | planned | S38 |
| | Organisation / team accounts (B2B) | mapped | Phase 2+ idea |
| **Monetisation** | Entitlements checked from day 1 | done (API) | S12; locked states in S20 |
| | Plans and prices (P-5) | mapped | KB 12 |
| | Payment provider adapter, webhooks, invoices, taxes | mapped | Backlog #14 |
| | Free trial, coupons, refunds policy | mapped | With billing |
| **Growth** | SEO (progressive, registry) | planned | S08 onward, audit S45 |
| | Product analytics (funnel, retention) | planned | S37, S44 |
| | Referral / sharing | mapped | Backlog #8 |
| | Email deliverability (SPF, DKIM, DMARC, sender domain) | planned | S47 |
| **Legal & privacy** | Terms, privacy policy, consents versioned (Ley 1581) | planned | S10, S36 (texts by the user / legal advisor) |
| | Data export and deletion | planned | S36 |
| | Cookie/analytics consent banner (if required by the final analytics setup) | mapped | S37 decides |
| | Data processing terms of AI providers checked | planned | S04, S05 |
| | Minors' accounts (P-3) | mapped | Backlog #15 |
| **Security** | OWASP baseline, rate limits, audit log | planned | security.md, S02, S38 |
| | Dependency and secret scanning | planned | S01 (audit, Dependabot), S46 |
| | Security review before launch | planned | S46 |
| | Penetration test by a third party | mapped | After launch |
| **Reliability** | Health checks, graceful shutdown | planned | S02 |
| | Backups + restore drill (Neon PITR) | planned | S47 |
| | Monitoring and alerts (Sentry, uptime, cost) | planned | S47 |
| | Status page | mapped | After launch |
| | Runbooks | planned | [`operations.md`](operations.md), S47 |
| **Cost** | AI cost per call, per user, per day | planned | S04, S44 |
| | Budget alerts at providers | planned | S47 |
| | Infrastructure cost review monthly | mapped | [`README.md`](README.md) §3 |
| **Quality** | CI, tests, e2e critical flows | planned | S01, S15… |
| | Accessibility WCAG AA | planned | Every UI spec, S45 |
| | Performance budgets | planned | [`../frontend/seo.md`](../frontend/seo.md) §7, S45 |
| | AI quality (golden sets) | planned | S04, S05, S42 |
| **Operations** | Admin panel (users, content, AI, settings) | planned | S38–S44 |
| | Feature flags | mapped | `app_settings` booleans cover simple cases; a flag system only if needed |
| | Release notes / changelog | planned | [`../delivery/release-notes.md`](../delivery/release-notes.md) |
| **Scale** | Horizontal API scaling, shared rate-limit store | mapped | S47 (D-59) |
| | Queue beyond pg-boss | mapped | [`../backend/jobs.md`](../backend/jobs.md) §4 |
| | CDN for static assets | planned | S47 (host) |
| | Internationalisation beyond es/en | mapped | Idea |

Review this map at each milestone; move items to `planned` only with the user's OK.
