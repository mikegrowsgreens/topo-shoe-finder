# Topo Shoe Finder — Design System

## Direction (committed 2026-08-14)

**"USGS quad map."** The brand is literally named after topographic maps — the finder should feel like planning a run on a paper quad: buff map stock, contour lines, elevation data set in mono, one trail-blaze orange marker showing the way. Minimal-technical outdoor, matching Topo Athletic's real positioning ("earned in the doing"), not SaaS.

WHY: replaces the previous default look (Inter + navy + teal gradient = AI slop). Every value below is a decision; do not drift back toward defaults.

## Palette (CSS vars in `app/globals.css`, mirrored in `tailwind.config.ts` — those files win on conflict)

| Token | Value | Use |
|---|---|---|
| `stone-50` | `#EFEBDD` | Canvas — buff map stock (USGS tan, NOT white, NOT MGG paper) |
| `stone-100` | `#E6E1CF` | Secondary surfaces, spec cells, footer |
| `stone-200` | `#D6D0B8` | Borders, dividers |
| `card` | `#F7F4EA` | Elevated cards on canvas |
| `ink` | `#1F2A1D` | Text — pine-black, never `#000` |
| `ink-soft` | `#54604F` | Secondary text |
| `contour` | `#8A7A56` | Tertiary text, map-line brown (USGS contour color) |
| `pine` | `#24371F` | Dark sections: quiz, hero, results header |
| `pine-deep` | `#182615` | Darker band inside pine sections |
| `woodland` | `#3D6140` | Green accent — badges, checks, labels (USGS woodland tint; AA on stone) |
| `woodland-soft` | `#8FB98F` | Labels/accents on dark pine only |
| `blaze` | `#E8630C` | Trail-blaze orange — NON-TEXT accents only (progress fill, rings, borders): white on it fails AA |
| `blaze-dark` | `#C24F05` | Text-bearing blaze: CTA fills + marker bars (white text = 4.8:1) |
| `blaze-deep` | `#A84303` | Blaze hover + orange TEXT on light surfaces (5:1 on stone) |
| `contour-ink` | `#6E6142` | Contour for TEXT duty: spec/table labels, GOOD marker (AA on stone-100/card) |

Banned: navy `#1A365D`, teal `#00A0A0`, purple/indigo, Tailwind zinc/slate/gray, gradients of any kind, white `#FFFFFF` full-page backgrounds.

## Typography

| Role | Face | Rules |
|---|---|---|
| Display | **Archivo** 800–900, tight tracking (−0.02em), uppercase allowed for h1 | h1/h2 only; big jumps (display ≥2.5× body) |
| Body/UI | **Archivo** 400/600 | via next/font, never Google Fonts CSS @import |
| Data | **IBM Plex Mono** | ALL specs (stack/drop/weight), eyebrow labels 11–12px uppercase +0.08em, progress/step labels, badges |

Banned fonts: Inter, Roboto, Arial, Open Sans, Lato, Poppins, Space Grotesk, system-ui-only.

## Signature moves

1. **Contour motif**: faint topographic contour-line SVG (`public/contours.svg`, stroke = contour/woodland at low opacity) behind hero, quiz, and results header. This is the identity carrier — always subtle, never decorative-blob.
2. **Specs read like map data**: every number in IBM Plex Mono with uppercase mono labels (elevation-marker energy).
3. **Match ranks are trail markers**: BEST = blaze-dark, GREAT = woodland, GOOD = contour-ink. Flat color blocks, no gradient header bars.
4. **Dark pine quiz**: the quiz flow stays on dark pine (focus mode), landing/results on buff stone.

## Layout rules

- Left-aligned headings on light sections; quiz stays centered (it's a focus flow).
- No 3-identical-card grids: "How it works" = numbered mono list; feature trios become spec-sheet rows with rules between them.
- One section padding rhythm: `py-16 md:py-20`. Hold it.
- Buttons: sharp-ish `rounded-md` (technical), never pill, never `rounded-2xl+`.
- Real product photos only; no emoji, no decorative blur, no marquee.

## Copy

Specific over vague: "20 shoes, 60 seconds, 3 matches" beats "Find your perfect shoe." Mono for numbers. No exclamation points, no "seamless/elevate".

## Verification

After any UI change: screenshot 1440/768/375, compare against this file, iterate. Run the `design-review` agent before ship. GA4 `G-LCRF7SMS2P` on all pages.

## Contrast law (hard-won 2026-08-14)

Every accent has a text-safe variant — use it whenever the color carries or backs text: `blaze` → `blaze-dark` (fill) / `blaze-deep` (text on light); `contour` → `contour-ink`. Never put white on raw `blaze` or small text in raw `contour`. Do NOT override Tailwind's spacing scale — it silently doubles every padding class.
