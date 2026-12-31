# Frontend — UI, responsive and accessibility

Visual system: [`../../design/DESIGN.md`](../../design/DESIGN.md) (produced in S06). Screens: KB 16 §4. Wireframes: `docs/design/wireframes/` (S07).

---

## 1. Tokens and components

- Tokens from DESIGN.md as CSS variables in `app/globals.css` (Tailwind v4 `@theme`): colours (brand, surfaces, text, states, skill colours L/S/R/W), typography, spacing, radii, shadows, motion durations.
- **No hex colours or raw pixel values in components:** Tailwind classes bound to tokens only. Variants with `cva`.
- shadcn/ui components live in `components/ui/`, themed once with the tokens; never restyled per page. New primitive: `pnpm dlx shadcn@latest add <name>` (shadcn skill / MCP).
- Every interactive element has hover, focus-visible, active and disabled states.
- Fonts with `next/font` (self-hosted, no layout shift).

## 2. Responsive

- **Desktop first, perfect at every width** from 360 px (D-27, KB 16 §1).
- Breakpoints from Tailwind defaults; layouts tested at 360, 768, 1024, 1440.
- Mobile: bottom navigation, primary actions in thumb reach, no hover-only affordances, touch targets ≥ 44 px.
- Desktop: top bar navigation (no sidebar), keyboard shortcuts in the player.

## 3. Motion

- Motion (Framer Motion) for UI transitions and the map; Rive for avatar, guides and celebrations once the final art exists; until then, the current SVGs with Motion (DESIGN.md, *Motion and celebrations*).
- `MotionConfig reducedMotion="user"` plus the profile's "Animaciones reducidas"; with reduced motion, celebrations become a static badge.
- Celebrations never block more than 3 s and can be skipped (KB 09 §9).
- Rive files and the map canvas load with `next/dynamic`.

## 4. Accessibility (WCAG 2.2 AA)

- Contrast AA (4.5:1 text, 3:1 large text and UI parts); checked when tokens are created (S06).
- Full keyboard use, visible focus, logical tab order, skip link in the app shell.
- Semantic HTML first (`button`, `nav`, `main`, headings in order); ARIA only to fill gaps (Radix covers dialogs, menus, tabs).
- Forms: every input has a label; errors linked with `aria-describedby`; error summary on submit.
- Colour is never the only signal: scores and states have a word or icon (KB 16 §6).
- Live regions announce grading results and timers' final warning.
- Audio: listening exercises hide the transcript until answered (it is what is evaluated); everywhere else audio has text.
- `eslint-plugin-jsx-a11y` at write time; `accessibility` and `web-design-guidelines` skills to review; Lighthouse accessibility ≥ 95 on every screen in S45.

## 5. States every screen draws

Loading (skeleton matching the layout), empty (with the next action), error (friendly + retry), success, offline; mobile and desktop. Shared components: `LoadingState`, `EmptyState`, `ErrorState` in `shared/components/`.
