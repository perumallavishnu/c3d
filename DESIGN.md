# Design system

Store for a small 3D printing studio in Bhimavaram. Audience: families buying gifts and pieces for
the home (name plates, photo lamps, idols), students, small businesses. Job: sell catalogue items
and custom prints, prepaid, on phones first.

Brand: **C3D**. Direction (owner): a luxury, trusted, worthy shopping site. Professional and easy
to use. No Telugu words in the interface. The name lives only in `src/lib/brand.ts`, and the logo
mark does not depend on it.

Scale of theatre: a shop, not a portfolio. No loader, no WebGL. Craft lives in type, space,
restraint, one quiet signature drawing and calm transitions.

## Concept card

```
Idea:        a fine studio that makes personal pieces to order, and shows its care in every detail.
Metaphor:    a jeweller's or ceramicist's shop: stone counters, warm light, hairline drawings.
Signature:   the hero vase draws itself in hairlines from the plinth up (the print process),
             then a brass light line drifts slowly over it.
Emotion:     calm, assured, "I can trust these people with a gift".
Motion verb: rise and settle (smooth expo eases, bottom-up reveals, no stepped or bouncy motion).
Screenshot:  serif headline "Personal pieces, made to last." beside the line-drawn vase on stone.
```

## Palette (quiet luxury)

| Role | Hex | Use |
|---|---|---|
| paper | `#FBFAF7` | page ground, warm white |
| stone (paper-2) | `#F2EEE6` | hero panel, image wells, row hovers |
| card | `#FFFFFF` | cards, forms, trust band |
| ink | `#151412` | text, primary buttons, footer |
| muted | `#6B655C` | secondary text, eyebrows (5.5:1 on paper) |
| line | `#E5DFD4` | hairlines |
| accent (emerald) | `#1F4A3A` | trust icons, focus ring, btn-primary, cart count |
| gold (brass) | `#A88A52` | fine details only: step numbers, the light line, Never small body text |

Seasonal banner tones (marigold, indigo, leaf) stay for the owner's festival banners only.

## Type

The site speaks in the logo's two voices.

- **Display: Iosevka Charon Mono** (Google Fonts, self-hosted in `src/fonts/` because Next's font
  list does not have it yet; 300/400/500/700). The "C3D" of the logo. Headings 28 px and up in Light
  300, tracking -0.02em, leading 1.04. Also prices and order numbers (`.num`, tabular figures),
  eyebrows (12 px, 500, tracking 0.14em) and buttons (13 px, 500, tracking 0.12em), all uppercase.
- **Text: Inria Sans** (Google, 300/400/700 + italic). The "WORLD" of the logo. Body 15 to 17 px,
  leading 1.6, nav and forms. Italic Light carries the second half of key headlines
  ("made to last"), so one headline holds both voices.
- Why they pair: both are narrow and humanist at heart. The mono is exact and even, like a print
  layer; Inria Sans has slightly irregular, hand-cut curves. Machine-made, finished by hand.

Scale: `--t-xl clamp(2.6rem, 1.4rem + 4.6vw, 5.6rem)`, `--t-l clamp(2rem, 1.4rem + 2.2vw, 3.2rem)`.

## Logo and icons

Lockup: **C3D** in Iosevka Charon Mono Light over **WORLD** in Inria Sans Regular, set to the same
width. Built as outlines in `src/components/logo-paths.ts` (drawn from the font files), so it is
sharp at every size and never waits for a font. `Logo` (stacked lockup) and `Mark` (C3D alone) in
`src/components/Logo.tsx`; both use `currentColor`. Favicon `src/app/icon.svg` is C3D on ink;
`apple-icon.tsx` and `opengraph-image.tsx` use the full lockup. Secondary logos from the owner
replace these paths when ready.

## Packaging layer (2026-12-23)

The box is part of the brand. Two extra colours carry it, in small doses only:
**kraft** `#C9A26B` / `#EFE3CF` (the box) and **tape yellow** `#FFD23F` (packing tape, stickers).
- `.tape`: a yellow tape strip with torn ends, set 2 degrees off straight. Labels like Trending,
  Gift, New. `.tape--ink` and `.tape--kraft` variants.
- `StampLine`: the roller stamp from the boxes as a slow band (`C3D WORLD`, cube, `MADE TO ORDER`...).
- Kraft panels: Gifts, "In every box", the waitlist page. One kraft band per page at most.
- **C3D cube submark** (draft, `Cube` in `Logo.tsx`): C, 3, D cut out of an isometric box.
  Favicon, gifts tile, stamp line. Replace with the final artwork when ready.

## Grid and shape

12 columns, max 1320 px, gutter `clamp(1rem, 0.5rem + 2vw, 3rem)`. Buttons and chips 2 px radius,
cards and media 6 px. Borders are 1 px hairlines.

## Motion language

- Eases: `expo.out` entrances, `power3.out` small things. Nothing stepped.
- Text: line masks rising from below (`data-split`), stagger 0.07 s.
- Buttons: a second tone rises from the bottom on hover/focus; the arrow steps right.
- Product cards: the image eases in 4%, the title gains a hairline.
- Nav: a hairline draws in from the left; the current page keeps it.
- Index rows: a stone band rises behind the row.
- Page change: no curtain. The current page stays until the next is ready; a 2 px emerald line
  runs along the top only if loading takes longer than 180 ms.
- Idle: the hero's brass line drifts over the vase; paused off screen, absent under reduced motion.

## Home composition

```
[ announcement: free delivery above ₹999 ]
[ eyebrow / serif headline / copy / 2 CTAs / delivery note  |  stone panel: vase drawing ]
[ trust band: secure checkout · checked by hand · tracked delivery · damage covered ]
[ owner's festival banner ]
[ Shop by category: index list, 2 columns ]
[ shelf 1 ] [ ink block: custom orders + example estimate ] [ shelves 2, 3 ]
[ How it works: 4 numbered steps ]
[ footer: C3D WORLD lockup, tagline, contact promise, Shop / Help columns, payment line ]
```

## Assumptions and placeholders

- Product photos are placeholders (hairline silhouettes marked "Photo coming soon").
- WhatsApp number and Instagram handle are not set.
