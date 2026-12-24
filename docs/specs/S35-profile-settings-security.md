# S35 — Profile, settings and account security

| Field | Value |
| --- | --- |
| Status | Draft |
| Milestone | M7 — Retention ([roadmap](../context/project/roadmap.md)) |
| Areas | api · contracts · web |
| Branch | `spec/s35-profile-settings-security` |
| Depends on | S34, S28 |
| Product (KB) | KB 16 §4 #17–#18; KB 02 §5–§6; KB 03 §1 (✏️ answers); KB 16 §1 (language) |
| Read first | [`backend/auth.md`](../context/backend/auth.md), [`frontend/i18n.md`](../context/frontend/i18n.md), [`security.md`](../context/security.md) |

## Goal

The learner sees their profile — avatar, overall range, skills radar with sublevels, total XP, streak, achievements, stats — and manages settings: personal data and editable onboarding answers, goals and daily minutes, reminder time, language, reduced animations, password, authenticator app (TOTP) with recovery codes, and active sessions.

## Scope

**In:**

- API: profile view (aggregates from progress, gamification), update profile fields and ✏️ onboarding answers (re-projected; plan and goal follow the new daily minutes from the next day), language, reduced animations.
- Security through Better Auth (S10 plugins): set password for Google-only accounts, change password (closes other sessions + notice email), TOTP enable (QR + manual key + confirm code), 10 recovery codes shown once and downloadable, disable TOTP (password or Google re-auth + code; closes other sessions), list sessions, revoke one, revoke all others.
- Web: `/profile` (`ProfileScreen`, `SkillRadar` reused, achievements preview linking to S28), `/profile/settings` sections — Datos, Metas y minutos, Recordatorio (from S34), Idioma, Notificaciones (S34), Seguridad, Animaciones reducidas, Modo vacaciones (moved from S29); Privacy section placeholder for S36.
- Language change switches next-intl locale immediately (profile + cookie).

**Out (and where it goes):**

- Privacy section (memories, consents, export, delete) → S36 · admin reset of a learner's 2FA → S39.

## Product rules

- Profile contents and settings sections (KB 16 §4 #17–#18).
- TOTP set-up, recovery codes, disabling rules; sessions 30 days, list with "Cerrar esta sesión" and "Cerrar todas"; changing the password or disabling 2FA closes the other sessions (KB 02 §5–§6).
- ✏️ onboarding answers editable later (KB 03 §1).
- Language from the profile; first value from the browser (KB 16 §1).

## Design

### API

| Method + path | Access | Prerequisites | Rate | Does |
| --- | --- | --- | --- | --- |
| `GET /api/me/profile` | session | onboarding completed | `reads` | Avatar config, range, skills, XP, streak, achievements count, stats |
| `PATCH /api/me/profile` | session | — | `writes` | Display name, country, timezone, language, reduced animations, daily minutes, target date |
| `PUT /api/me/onboarding-answers/:questionKey` | session | editable question (`onboarding.not_editable`) | `writes` | Edits an ✏️ answer and re-projects |
| Better Auth `/api/auth/*` (password, two-factor, sessions) | session | per Better Auth | `auth` | Security actions (documented, not wrapped) |

### Web

| Route | Page does | Screen / components | SEO row |
| --- | --- | --- | --- |
| `/profile` | Metadata (`noindex`), prefetch profile | `ProfileScreen`, `SkillRadar`, `StatsGrid` | `/profile` |
| `/profile/settings` | Prefetch profile + preferences + sessions | `SettingsScreen` + sections, `TotpSetupDialog`, `RecoveryCodesDialog`, `SessionsList` | `/profile/settings` (updated) |

## Decisions

## Tasks

1. [ ] Profile use cases + routes + tests (re-projection, minutes change effective next day).
2. [ ] Security flows wired to Better Auth; email notice on password change; tests for "closes other sessions".
3. [ ] Profile screen; settings sections; language switch.
4. [ ] Manual check: TOTP with a real authenticator app, recovery code sign-in, sessions revoke on two browsers.
5. [ ] SEO rows; close-out.

## Acceptance criteria

- [ ] AC1 — Profile shows the KB contents with real data · *verify:* manual.
- [ ] AC2 — Editing daily minutes changes the goal and the plan from the next local day · *verify:* test.
- [ ] AC3 — TOTP can be enabled with a real app; recovery codes shown once; a recovery code signs in once · *verify:* manual + test.
- [ ] AC4 — Changing the password or disabling TOTP closes the other sessions · *verify:* test + manual on two browsers.
- [ ] AC5 — Revoking a session signs that device out · *verify:* manual.
- [ ] AC6 — Changing the language switches the UI immediately and persists · *verify:* manual.

## Docs to update

- [ ] `api-access.md` · `backend/auth.md` · `seo-registry.md` · CHANGELOG.

## Open questions

- Which onboarding answers are ✏️ editable? KB 03 marks them per question; confirm the list when S13's seed is reviewed.

## Follow-ups

## Close-out
