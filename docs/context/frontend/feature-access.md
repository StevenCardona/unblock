# Frontend — feature access

What each screen shows depending on the session, the learner's journey, the plan and the role. The API decides; the UI only **reflects** decisions it receives from `GET /api/me` and `GET /api/me/entitlements`, and handles the API's refusal codes. Backend mirror: [`../backend/api-access.md`](../backend/api-access.md). Product rules: KB 12, D-08, D-20.

---

## 1. Layers of access in the UI

| Layer | Source | UI behaviour |
| --- | --- | --- |
| Session | Cookie + `GET /api/me` | No session → auth screens; blocked account → blocked screen; product layouts decide ([`routing-and-rendering.md`](routing-and-rendering.md) §6) |
| Journey state | `useMe()`: `onboardingCompleted`, `placementCompleted` | Onboarding pending → `/onboarding`. Placement pending → **explore mode**: everything visible, playable things locked with the CTA "Haz tu prueba de nivel y armamos tu camino." (never a redirect) |
| Progression | API data per item (`isLocked`, `lockReason`) | Locked worlds/stages show the lock and why; the UI never computes unlocks |
| Plan feature | `useEntitlements()` → `{ feature, enabled, limit, used, renewsAt }` | Boolean off → `FeatureGate` locked state; quota reached → "Vuelve mañana" / renew date; future paid plans → upsell placeholder |
| Role (admin app) | `useMe().role` | Sidebar and actions filtered by role; the API still refuses ([`admin.md`](admin.md)) |

## 2. Building blocks (`modules/entitlements`)

Built in S20, with the first screen that shows a plan limit (D-86). The endpoint exists since S12.

| Piece | What it does |
| --- | --- |
| `useEntitlements()` | React Query hook over `GET /api/me/entitlements` (prefetched in the `(app)` layout) |
| `useFeature(feature)` | `{ isEnabled, limit, used, remaining, renewsAt }` for one feature key |
| `FeatureGate` | `feature`, `children`, `lockedFallback`: renders children or the locked state |
| `LockedFeatureCard` | Standard locked state: icon, short reason, optional CTA. Copy by reason: `explore_mode`, `progression`, `plan`, `quota` |
| `handleAccessError(error)` | Maps `entitlement.required`, `entitlement.quota_exceeded`, `placement.required`, `stage.locked`, `onboarding.required` to the same locked states when an action is refused |

Rules: hide nothing that the learner could get by playing (show the lock and the way to open it); hide only what a role must not see (admin). The UI never trusts its own gate for writes: a refused action shows the locked state from the error code.

## 3. Feature map

How each gated feature behaves in the UI today (plan `free` has everything) and how it will behave when plans exist. Keys from KB 12 §4.

| Feature key | Screens / actions | MVP (`free`) | When a plan lacks it or the quota is used (future) | Spec |
| --- | --- | --- | --- | --- |
| `daily_stages` | Start stage (map, world, today's plan) | Unlimited | Stage card: "Ya hiciste tus pasos de hoy" + renew time; upsell | S22, S23 |
| `speaking_minutes` | Spoken exercises in the player | Unlimited (technical AI limit applies) | Player offers written/listening equivalents; message with renew time | S17, S20 |
| `placement_retake` | "Repetir prueba" in profile/placement | Unlimited | Button disabled with renew date | S18, S21 |
| `advanced_stats` | Detailed stats block in profile | Enabled | Block shows a locked preview | S35 |
| `streak_freezes_max` | Store: buy streak freeze | 2 held max | Buy button disabled: "Ya tienes el máximo" | S29 |
| `level_exam` | `/exam/[skill]` (phase 2) | — | — | Backlog |
| `practice_on_demand` | Practice on demand (phase 2) | — | — | Backlog |
| `roleplay_voice` | Voice role-play (phase 2) | — | — | Backlog |
| `ai_avatar` | Avatar from photo (phase 2) | — | — | Backlog |

## 4. Journey and progression gates per screen

| Screen | Needs session | Needs onboarding | Placement pending (explore mode) | Other gates |
| --- | --- | --- | --- | --- |
| Welcome, legal | no | — | — | — |
| Auth screens | no (signed-in → `/map`) | — | — | — |
| `/onboarding` | yes | pending only | — | — |
| `/map`, `/map/worlds/[worldKey]` | yes | yes | Visible; stages locked with placement CTA | Progression locks |
| `/placement` | yes | yes | Main CTA | `placement_retake` on retake |
| `/play/stage/[stageId]` | yes | yes | Not reachable (CTA instead) | `stage.locked`, `daily_stages` |
| `/play/review` | yes | yes | Not reachable | Needs due items |
| `/study` and concepts | yes | yes | Visible; personal sections empty with CTA | Per feature (S30–S32) |
| `/profile`, `/profile/settings`, `/profile/achievements` | yes | yes | Visible; radar empty with CTA | `advanced_stats` |
| `/store`, `/avatar` | yes | yes | Visible | `streak_freezes_max` |

## 5. When a spec adds a gated feature

1. Feature key agreed in KB 12 (if new, it is a product decision: ask).
2. Backend row in [`../backend/api-access.md`](../backend/api-access.md) §4–§5.
3. Row in §3 (and §4 if it is a screen).
4. Use `FeatureGate` / `useFeature` and `handleAccessError`; copy keys in es and en for each locked reason.
5. Test the locked state (component test) and the refused action (e2e or component with a mocked `ApiError`).
