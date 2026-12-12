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
| ink | `#151412` | text, primary buttons, footer, curtain |
| muted | `#6B655C` | secondary text, eyebrows (5.5:1 on paper) |
| line | `#E5DFD4` | hairlines |
| accent (emerald) | `#1F4A3A` | trust icons, focus ring, btn-primary, cart count |
| gold (brass) | `#A88A52` | fine details only: step numbers, the light line, one band of the mark. Never small body text |

Seasonal banner tones (marigold, indigo, leaf) stay for the owner's festival banners only.

## Type

- **Display: Cormorant Garamond** (Google, 500/600 + italic). Headings 28 px and up, letter-spacing
  -0.012em, leading 1.02. Italic carries the second half of key headlines ("made to last").
- **Text: Manrope** (Google, variable). Body 15 to 17 px, leading 1.6. Prices, order numbers and
  every number a shopper must read are set in Manrope semibold, lining tabular figures.
- **Eyebrows and buttons:** Manrope 12 to 12.5 px, 600, uppercase, tracking 0.14 to 0.16em.
- Wordmark: the name in Cormorant semibold capitals, tracking 0.2em.

Scale: `--t-xl clamp(2.6rem, 1.4rem + 4.6vw, 5.6rem)`, `--t-l clamp(2rem, 1.4rem + 2.2vw, 3.2rem)`.

## Logo and icons

Mark: a sphere half built from four print layers (top layer brass), the outline above showing
what it will become. Name-independent. `Mark` in `src/components/Logo.tsx`; favicon
`src/app/icon.svg`, `apple-icon.tsx`, `opengraph-image.tsx` (the share card reads `brand.name`).

## Grid and shape

12 columns, max 1320 px, gutter `clamp(1rem, 0.5rem + 2vw, 3rem)`. Buttons and chips 2 px radius,
cards and media 6 px. Borders are 1 px hairlines.

## Motion language

- Eases: `expo.out` entrances, `expo.inOut` curtains, `power3.out` small things. Nothing stepped.
- Text: line masks rising from below (`data-split`), stagger 0.07 s.
- Buttons: a second tone rises from the bottom on hover/focus; the arrow steps right.
- Product cards: the image eases in 4%, the title gains a hairline.
- Nav: a hairline draws in from the left; the current page keeps it.
- Index rows: a stone band rises behind the row.
- Page transition: six ink panels rise and lift (0.55 s). Reduced motion: a short fade.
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
[ footer: mark + name, tagline, contact promise, Shop / Help columns, payment line ]
```

## Assumptions and placeholders

- Product photos are placeholders (hairline silhouettes marked "Photo coming soon").
- WhatsApp number and Instagram handle are not set.
