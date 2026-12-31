# Design system

Status: **approved by the user** (2026-12-25; guides, illustration and light theme on 2026-12-31) — the design system and the wireframes are the reference for every UI spec. The name **Unblock** is provisional until its availability is settled (P-1).

## Where things are

| Path | What |
| --- | --- |
| [`system-design/index.html`](system-design/index.html) | Living design system: brand, colour, type, spacing, motion, icons, every component and state |
| `system-design/css/tokens.css` | Design tokens as CSS variables (become the Tailwind theme in S08) |
| `system-design/css/components.css` | Component styles used by the design system and every wireframe |
| `system-design/js/ui.js` | Small demo interactions (no libraries) and the icon sprite |
| [`wireframes/index.html`](wireframes/index.html) | Directory of every screen in flow order: learner app `01`–`39`, admin `a01`–`a08` |
| `wireframes/viewer.*` | Review bar on each wireframe: previous/next, state selector, width 1440/768/360, sheet (route, endpoint, access, SEO, spec) |
| [`guides.md`](guides.md) | The 10 world guides: name, role, look, personality |
| [`prompts.md`](prompts.md) | Prompts for Stitch / ChatGPT / other tools to make the final illustrations (logo and icons are done) |
| `assets/logo/` | Final logo: `mark.svg` (symbol only), `wordmark.svg` / `wordmark-light.svg` (symbol + name, text as paths; light version for dark backgrounds), `favicon.ico` (16, 32, 48) |
| `assets/icons/` | PWA icons: `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon-180.png` |
| `assets/og/` | `og-background.png` (1200×630) for link previews. In code: `wordmark-light.svg` at 72, 72 and a white title on the left, at most 640 px wide |
| `assets/` (other folders) | Flat SVGs the product is built with: guides, worlds, avatar parts, store items, state illustrations. The final art replaces them in the same files |

Open the HTML files straight from disk (file://); no server needed.

## Direction: "Noche de código"

- **Feels like a video game**, not a course: a 2D map with worlds and a path of steps, the learner's avatar walking it, a guide per world, celebrations and rewards. **Friendly and motivating, never childish.**
- **Colour:** violet `#5B4BE6` primary; night indigo `#1C1846` top bar (learner) and sidebar (admin) with light content `#F6F5FB`; lime `#84CC16` for success and XP, orange `#F97316` for streak, cyan `#06B6D4` for gems. Skills: L blue, S pink, R teal, W amber — always with icon and letter, never colour alone.
- **Type:** Space Grotesk (titles, numbers), Inter (text), JetBrains Mono (code, keys).
- **Shape:** rounded (cards 16–24 px), primary and success buttons with a game-like bottom edge that presses down.
- **Illustration:** flat vector (SVG): geometric shapes, no outlines, one soft shadow per object, colours from the palette. Worlds are islands with one icon; guides and avatar are busts.
- **Layout (learner):** no sidebar. Top bar: logo + Mapa · Estudio on the left; streak, gems, daily goal and the user menu (Perfil, Logros, Tu personaje, Tienda, Ajustes, Cerrar sesión) on the right. Mobile: bottom bar with Mapa · Estudio. **The map is the main view, full screen**, with Plan de hoy and Misiones floating on the right, collapsed by default (decided by the user on 2026-12-23/24). Other screens use a 1600 px container; Perfil uses two columns (character and skills fixed on the left, the rest on the right).
- **Desktop first, perfect from 360 px;** focus mode for exercises (no navigation, one task per screen).
- Light theme only in the MVP; dark theme is in the [phase 2 backlog](../specs/README.md#phase-2-backlog).

## Contrast (WCAG AA, checked 2026-12-31)

The 30 text/background pairs of the tokens pass; the main ones are below. Text needs 4.5:1; large text and UI parts need 3:1.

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

Skill text on its own tint: L 4.93, S 5.03, R 4.59, W 4.57.

**Colour blindness** (skill colours simulated, distance between each pair; under 30 they are easy to confuse): Speaking and Reading are close in protanopia (25) and deuteranopia (15); Listening and Reading (21), and Speaking and Writing (25), in tritanopia. A skill therefore **always** shows its letter or name, also in charts and small badges.

## Motion and celebrations

| Moment | Movement | Duration token |
| --- | --- | --- |
| Press, hover, focus | Button sinks on its edge, colour change | `--duration-instant`, `--duration-fast` |
| Dialog, toast, feedback panel | Fades and grows a little (`--ease-spring`) | `--duration-base` |
| Map | Current world pulses, the avatar floats | Loop, slow and small |
| Celebration | Card pops in over the night gradient, confetti falls, a bar shows the time left | `--duration-celebration` (2.4 s) |

- **Celebrate only** what KB 09 §9 lists, plus an error overcome, as drawn in [`23-celebrations.html`](wireframes/23-celebrations.html). One card each: symbol, short title, what was earned.
- Never more than 3 s; "Saltar" and the Escape key close it at once. Several in a row are queued.
- **Reduced motion** (system or profile): the same card without confetti, bounce or timer, closed by the learner. Nothing is communicated only by movement.
- They are built with the current SVGs and Motion, as in the wireframe. Rive files come with the final art.

## Rules for code

- No hex colours in components: tokens only. shadcn/ui themed with the tokens; no ad-hoc styles per page.
- Every interactive element has hover, focus (visible ring), active and disabled states.
- Every screen designs loading (skeleton), empty (with the next action), error (kind, with "Reintentar") and, where it applies, locked states (`explore_mode`, `progression`, `plan`, `quota` — [`feature-access.md`](../context/frontend/feature-access.md)).
- Motion follows the section above; `prefers-reduced-motion` and the in-app setting show a static version.
- Icons: line icons, `currentColor`, 24 px grid, always with a text label or `aria-label`.

## Review outcome (2026-12-25)

1. Visual direction, tokens and components: approved as drawn.
2. Study with sub-routes and placement full screen: approved as drawn (D-63).
3. Guide names and looks ([`guides.md`](guides.md), P-2): approved on 2026-12-31 in S06.
4. Items marked `[por confirmar]` inside the wireframes belong to the spec named in each one and are settled there.
