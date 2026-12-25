# Design system

Status: **approved by the user** (2026-12-25) — the design system and the wireframes are the reference for every UI spec. Final: name **Unblock** and logo (`assets/logo/`). Still open: the 10 guides (P-2, [`guides.md`](guides.md)) and the dark theme (S06).

## Where things are

| Path | What |
| --- | --- |
| [`system-design/index.html`](system-design/index.html) | Living design system: brand, colour, type, spacing, motion, icons, every component and state |
| `system-design/css/tokens.css` | Design tokens as CSS variables (become the Tailwind theme in S08) |
| `system-design/css/components.css` | Component styles used by the design system and every wireframe |
| `system-design/js/ui.js` | Small demo interactions (no libraries) and the icon sprite |
| [`wireframes/index.html`](wireframes/index.html) | Directory of every screen in flow order: learner app `01`–`39`, admin `a01`–`a08` |
| `wireframes/viewer.*` | Review bar on each wireframe: previous/next, state selector, width 1440/768/360, sheet (route, endpoint, access, SEO, spec) |
| [`guides.md`](guides.md) | The 10 world guides — provisional names and looks (P-2) |
| [`prompts.md`](prompts.md) | Prompts for Stitch / ChatGPT / other tools to make the final icons and illustrations (the logo is done) |
| `assets/logo/` | Final logo: `mark.svg` (symbol only), `wordmark.svg` / `wordmark-light.svg` (symbol + name, text as paths; light version for dark backgrounds), `favicon.ico` (16, 32, 48) |
| `assets/` (other folders) | Placeholder flat SVGs: guides, worlds, avatar parts, store items, state illustrations |

Open the HTML files straight from disk (file://); no server needed.

## Direction (proposed: "Noche de código")

- **Feels like a video game**, not a course: a 2D map with worlds and a path of steps, the learner's avatar walking it, a guide per world, celebrations and rewards. **Friendly and motivating, never childish.**
- **Colour:** violet `#5B4BE6` primary; night indigo `#1C1846` top bar (learner) and sidebar (admin) with light content `#F6F5FB`; lime `#84CC16` for success and XP, orange `#F97316` for streak, cyan `#06B6D4` for gems. Skills: L blue, S pink, R teal, W amber — always with icon and letter, never colour alone.
- **Type:** Space Grotesk (titles, numbers), Inter (text), JetBrains Mono (code, keys).
- **Shape:** rounded (cards 16–24 px), primary and success buttons with a game-like bottom edge that presses down.
- **Illustration:** flat vector (SVG), geometric, from the palette.
- **Layout (learner):** no sidebar. Top bar: logo + Mapa · Estudio on the left; streak, gems, daily goal and the user menu (Perfil, Logros, Tu personaje, Tienda, Ajustes, Cerrar sesión) on the right. Mobile: bottom bar with Mapa · Estudio. **The map is the main view, full screen**, with Plan de hoy and Misiones floating on the right, collapsed by default (decided by the user on 2026-12-23/24). Other screens use a 1600 px container; Perfil uses two columns (character and skills fixed on the left, the rest on the right).
- **Desktop first, perfect from 360 px;** focus mode for exercises (no navigation, one task per screen).
- Light theme only in the MVP; dark theme `[por confirmar]`.

## Contrast (WCAG AA, checked 2026-12-23)

All 28 text/background pairs of the tokens pass. Text needs 4.5:1; large text and UI parts need 3:1.

| Pair | Ratio | | Pair | Ratio |
| --- | --- | --- | --- | --- |
| Ink on page / card | 16.1 / 17.4 | | Success text on card / tint | 5.25 / 4.80 |
| Secondary text on card / page | 7.44 / 6.86 | | Streak text on card / tint | 5.18 / 4.68 |
| White on primary button | 5.84 | | Gems text on card / tint | 5.36 / 4.87 |
| Brand text on card / tint | 6.97 / 6.00 | | Warning text on tint | 5.18 |
| Ink on lime button | 7.40 | | Danger text on card / tint | 5.74 / 5.02 |
| White on danger button | 4.93 | | Skill L / S / R / W text on card | 5.71 / 5.87 / 5.21 / 5.14 |
| Sidebar text / muted on night | 11.5 / 6.57 | | Strong border, focus ring on card (UI) | 3.28 / 5.84 |
| Lime XP on night (large/UI) | 10.98 | | | |

## Rules for code

- No hex colours in components: tokens only. shadcn/ui themed with the tokens; no ad-hoc styles per page.
- Every interactive element has hover, focus (visible ring), active and disabled states.
- Every screen designs loading (skeleton), empty (with the next action), error (kind, with "Reintentar") and, where it applies, locked states (`explore_mode`, `progression`, `plan`, `quota` — [`feature-access.md`](../context/frontend/feature-access.md)).
- Motion ≤ 2 s and skippable; `prefers-reduced-motion` and the in-app setting show a static version.
- Icons: line icons, `currentColor`, 24 px grid, always with a text label or `aria-label`.

## Review outcome (2026-12-25)

1. Visual direction, tokens and components: approved as drawn.
2. Study with sub-routes and placement full screen: approved as drawn (D-63).
3. Guide names and looks ([`guides.md`](guides.md), P-2): open, closed in S06.
4. Items marked `[por confirmar]` inside the wireframes belong to the spec named in each one and are settled there.
