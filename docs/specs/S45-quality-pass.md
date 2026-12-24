# S45 — Quality pass

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M9 — Launch ([roadmap](../context/project/roadmap.md)) |
| Areas | web · admin |
| Branch | `spec/s45-quality-pass` |
| Depends on | S44 (all product specs done) |
| Product (KB) | KB 16 (all); KB 17 (brand voice) |
| Read first | [`frontend/ui-and-accessibility.md`](../context/frontend/ui-and-accessibility.md), [`frontend/seo.md`](../context/frontend/seo.md) §7–§8, [`frontend/seo-registry.md`](../context/frontend/seo-registry.md), [`frontend/i18n.md`](../context/frontend/i18n.md) |

## Goal

Before launch, every screen of the web app and the admin is checked as a whole against the quality bars: accessibility (WCAG 2.2 AA, Lighthouse ≥ 95), responsive behaviour at the target widths, complete and consistent copy in Spanish and English, SEO registry and metadata coherence, and performance budgets. Issues found are fixed here if small, or listed as follow-ups with the user's agreement.

## Scope

**In:**

- Screen inventory from `seo-registry.md` (every route) and the admin routes.
- Accessibility: keyboard path, focus order and visibility, labels, contrast, reduced motion, screen-reader pass (NVDA desktop, VoiceOver iPhone) on the critical flows; Lighthouse accessibility per route; `accessibility` and `web-design-guidelines` skills.
- Responsive: 360, 390, 768, 1024, 1440 px; installed PWA on Android and iPhone (safe areas, offline page).
- Copy: missing or unused message keys (script in the repo), consistency of terms with the glossary, tone (KB 16 §2, KB 17), English review of `en.json`.
- SEO: every registry row matches the live route (title ↔ H1 ↔ content, canonical, hreflang, robots, JSON-LD validity, sitemap contents); `seo` skill.
- Performance: public pages meet the budgets (LCP ≤ 2.0 s, INP ≤ 150 ms, CLS ≤ 0.05) on a mid-range mobile profile; app bundle size per route reviewed (`next-performance`, `core-web-vitals`).
- E2E: all 5 flows green; add any missing assertion found.
- Script `messages:check` (missing/unused keys) committed and added to CI.

**Out (and where it goes):**

- Security review → S46 · production measurements → S47.

## Product rules

- Interface, copy, language and SEO rules (KB 16); brand voice (KB 17).

## Design

No new endpoints or routes. A checklist file per area is kept in the spec close-out (not in the repo docs).

## Decisions

## Tasks

1. [ ] Build the screen inventory and the checklist.
2. [ ] Accessibility pass + fixes.
3. [ ] Responsive and installed-PWA pass + fixes.
4. [ ] Copy pass + `messages:check` script in CI.
5. [ ] SEO registry audit + fixes.
6. [ ] Performance measurement + fixes.
7. [ ] Follow-ups agreed with the user; close-out.

## Acceptance criteria

- [ ] AC1 — Lighthouse accessibility ≥ 95 on every route; critical flows usable with keyboard and screen reader · *verify:* report in close-out.
- [ ] AC2 — No layout breaks at the 5 widths and in the installed PWA · *verify:* screenshots.
- [ ] AC3 — `messages:check` passes in CI (no missing or unused keys) · *verify:* CI run.
- [ ] AC4 — Every `seo-registry.md` row matches the live route; Lighthouse SEO 100 on public pages · *verify:* report.
- [ ] AC5 — Public pages meet the Core Web Vitals budgets · *verify:* report.

## Docs to update

- [ ] `seo-registry.md` (status `live` per row) · `delivery/ci.md` (messages check) · CHANGELOG.

## Open questions

- Who reviews the English copy (native speaker or professional)? `[por confirmar]`

## Follow-ups

## Close-out
