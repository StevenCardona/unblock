# Prompts for external design tools

Copy-paste prompts to produce the final visual assets with an image or UI tool (Google Stitch, ChatGPT images, Figma AI, Recraft…). The SVGs in [`assets/`](assets/) are placeholders drawn for the wireframes; these prompts replace them.

How to use:

1. Paste **§0 Style block** first, then the prompt of the asset.
2. Ask for **SVG** when the tool supports it (Recraft, Figma); otherwise PNG at 2× and vectorise later.
3. Save with the exact path and name given, so wireframes and code pick it up.
4. "Unblock" is the **working name** (P-1, [KB 17](../context/knowledge-base/17-marca.md)). If the name changes, change it in the prompts before generating the logo.

## 0. Style block (paste before every prompt)

```text
Brand: "Unblock", a game-like web app where Spanish-speaking tech professionals learn English for work.
Personality: friendly, challenging, optimistic. For adults in tech — playful like a video game, never childish.
Illustration style: flat vector, simple geometric shapes, no gradients except subtle ones, no outlines or a thin
dark-indigo outline only, soft rounded corners, minimal detail, generous negative space.
Palette (use only these):
  violet #5B4BE6 (primary), deep violet #3B2DB0, night indigo #1C1846, night deep #120F33,
  lime #84CC16 (success/XP), orange #F97316 (streak), cyan #06B6D4 (gems),
  blue #2563EB (listening), pink #DB2777 (speaking), teal #0D9488 (reading), amber #D97706 (writing),
  ink #17153A, light surface #F6F5FB, white #FFFFFF.
Typography reference: Space Grotesk (titles), Inter (text).
Avoid: photorealism, 3D renders, text inside illustrations (unless asked), brand logos of real companies,
stereotypes, anything that looks like Duolingo's owl or any existing mascot.
```

## 1. Logo — symbol + wordmark

Save: `assets/logo/mark.svg`, `assets/logo/wordmark.svg` (ink text), `assets/logo/wordmark-light.svg` (white text, for night surfaces).

```text
Design a logo for "Unblock". Two parts:
1) Symbol: a simple geometric mark that reads at 16 px. Idea: a block / square that opens or breaks free —
   a chevron or path escaping a square, suggesting "unblocking" and moving forward to the next level.
   Violet #5B4BE6 with one lime #84CC16 accent. No letters inside, or at most a stylised "u".
2) Wordmark: the word "unblock" in lowercase, geometric sans similar to Space Grotesk Bold,
   tight but readable letter spacing, ink #17153A. The symbol sits to the left, vertically centred.
Deliver: symbol alone, horizontal lockup, white version for dark indigo #1C1846 backgrounds.
Show it at 16, 32, 64 and 256 px to prove it still reads small. Flat, no gradients, no shadows.
```

## 2. Favicon and PWA icons

Save: `assets/icons/favicon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon-180.png`.

```text
Using the approved Unblock symbol (attached), produce app icons:
- favicon: symbol only, transparent background, optimised for 16 and 32 px (thicker strokes if needed).
- PWA 192 and 512: symbol centred on a night indigo #1C1846 rounded square, symbol in violet #5B4BE6 + lime accent.
- Maskable 512: same, but the symbol must fit inside the central 80% safe zone (circle of 409 px diameter);
  the background fills the whole canvas edge to edge.
- Apple touch 180: no transparency, background #1C1846.
```

## 3. Link preview (Open Graph) background

The OG image text is rendered in code with `next/og` ([`frontend/seo.md`](../context/frontend/seo.md)); only the background art is needed.

Save: `assets/og/og-background.png` (1200×630).

```text
A 1200x630 background for link previews. Night indigo #1C1846 to #120F33, a soft 2D path of small rounded
world islands winding from bottom-left to top-right (flat, simple), tiny lime and cyan sparkles.
Keep the left 60% calm and empty: a title in white will be placed there in code. No text in the image.
```

## 4. App screenshots for stores / landing (optional, after the UI is built)

Not needed now. Use real screenshots of the built app, never mockups presented as the real product.

## 5. The 10 world guides — character sheets

Save: `assets/guides/NN-name.svg` (portrait 200×200, head and shoulders, coloured round background) and `assets/guides/NN-name-full.svg` (full body, transparent background). Names and looks: [`guides.md`](guides.md) (provisional, P-2).

Base prompt (repeat for each row of `guides.md`, replacing the brackets):

```text
Character design, flat vector, for a work-English learning game. Adult tech professional, friendly and credible,
not a cartoon kid. Name: [Maya]. Role: [HR / Onboarding buddy] in a software company.
Look: [woman, long brown hair, teal top]. Personality: [warm and welcoming].
Deliver: (a) head-and-shoulders portrait centred on a round [pale teal #DFF7F3] background, 200x200;
(b) full body standing, neutral pose, transparent background; (c) 4 expressions of the portrait:
neutral, happy, encouraging, "almost there" (kind, not disappointed).
Same proportions and line style as the other guides in the set (attach previous ones when available).
```

Diversity check before approving the set: gender balance, skin tones, ages (25–55), origins that match the accents of each world's audios; no stereotypes tied to role or origin.

## 6. The 10 worlds — island illustrations

Save: `assets/worlds/NN-key.svg` (square 240×240, transparent background). Keys: `first-day`, `daily-standup`, `tickets-bugs`, `slack-email`, `feedback-review`, `client-meeting`, `demo-presentation`, `one-on-one`, `incidents`, `job-interview` ([KB 06 §2](../context/knowledge-base/06-curriculo-y-mundos.md)).

```text
A small floating island / platform illustration for a 2D game map, flat vector, isometric-free (front 3/4 view),
transparent background, 240x240. Theme: [Daily Standup — a standing circle around a board with sticky notes
and a small timer]. One dominant colour from the palette ([violet]) plus neutrals. No text, no logos.
Must read clearly at 72 px. Same base shape and lighting as the other islands in the set.
```

Theme hints: First Day (welcome desk, badge, laptop) · Daily Standup (board with sticky notes, timer) · Tickets & Bugs (bug on a ticket card, magnifier) · Slack & Email (chat bubbles, envelope) · Feedback & Code Review (code window with comment pins) · Client Meeting (meeting table, video call screen) · Demo & Presentation (stage, slide with a chart) · 1:1 & Career (two chairs, coffee, growth arrow) · Incidents (server rack, warning light, pager) · Job Interview (two chairs facing, résumé, handshake).

## 7. Map background per season

Save: `assets/map/season-a1.svg` … `season-c1.svg` (1440×2400 portrait, tiles vertically).

```text
A vertical 2D game-map background for one season of the course, flat vector, soft and low contrast so UI nodes
on top stay readable. Season [A2]: [light lavender ground #F6F5FB with soft violet hills]. Include a faint winding
dirt path from bottom to top, a few trees, rocks and small tech props (tiny laptops, signposts) far from the path.
No text. Must tile vertically without a visible seam. Each season changes the ground colour and props
(A1 green meadow, A2 lavender hills, B1 city park, B2 skyline at dusk, C1 night city with neon accents).
```

## 8. Avatar parts

Save: `assets/avatar/<part>-<n>.svg` (all on the same 200×200 canvas so they stack). Parts: `skin-1…5`, `hair-1…8`, `top-*`, `accessory-*`, `background-*`. Store items (cap, T-shirt, hoodie, sunglasses, headphones, space background): `assets/items/*.svg`.

```text
A modular avatar kit, flat vector, adult tech professional, front view, head and shoulders, 200x200 canvas.
Every part on its own transparent layer, perfectly aligned so they can be stacked in code:
base head and neck in 5 skin tones; 8 hairstyles (short, long, curly, bun, buzz, bob, braids, covered with a
headscarf); tops (T-shirt, hoodie, shirt, blazer); accessories (glasses, sunglasses, headphones, cap);
backgrounds (plain colours from the palette, space). Neutral friendly expression. No text, no logos.
```

## 9. Empty, error and status illustrations

Save: `assets/states/<name>.svg` (240×180, transparent). Names: `empty`, `search`, `offline`, `error`, `lock`, `done`, `maintenance`.

```text
A set of 7 small spot illustrations for app states, flat vector, same style as the guides and worlds,
240x180, transparent background, mostly violet and neutrals with one accent colour each:
empty (an open box with a sparkle), search (magnifier over a blank card), offline (unplugged cable / cloud with a
slash), error (a small robot shrugging, friendly, not scary), lock (padlock on a world island),
done (a checkmark flag on a hill, lime accent), maintenance (wrench and gear). No text.
```

## 10. Celebrations (reference for Rive)

These are references for the animator; the final animations are built in Rive.

Save: `assets/celebrations/<name>.png` (key frames) and the `.riv` files in the web app when S27 starts.

```text
Storyboard of 3 key frames each, flat vector, for short celebration animations (≤ 2 s, skippable) in a learning
game for adults: stage passed (stars pop in one by one), 3 stars (burst of lime and violet confetti),
world completed (the guide waves, island lights up), sublevel up (badge flips from A2.2 to A2.3),
streak milestone (flame grows and settles, orange #F97316), achievement unlocked (badge drops and shines),
daily goal (ring closes with a lime glow), error defeated (a bug shrinks and disappears).
Also show the static version for reduced motion: one frame, no confetti, same message.
```
