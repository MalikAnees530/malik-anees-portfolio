# Bold Overhaul — Handover

**Status: merged and live on `main`** (Phase 1→6 commits `b2ba919`→`4d936c6`; the
`bold-overhaul` work branch is now folded into `main`). Auto-deploys to Vercel at
`malikanees.dev`. This document summarises the redesign, the design tokens,
performance, and follow-ups.

The scores and quality checklist below were **independently re-verified** on
`main` via `scripts/qa.mjs` (Puppeteer + axe-core across 7 widths) and a mobile
Lighthouse run — see "Verification" at the bottom.

## What changed (visually)

1. **Quiet premium hero (replaces the WebGL dot-sphere).** The three.js
   point-cloud head was removed entirely. The hero is now pure CSS/SVG: a soft
   cyan/violet gradient wash + faint topographic contour lines (masked, low
   opacity), with a small pointer parallax on desktop. The portrait is now the
   visual anchor — enlarged, with a cyan→violet gradient ring and soft glow.
2. **Brighter, AA-clean text + richer palette** (Phase 1): `--text-secondary`
   and `--text-dim` raised; section headings are solid (no fading gradient);
   a second accent — electric violet — was introduced alongside cyan.
3. **Cinematic scroll** (Phase 3): grouped, staggered, directional reveals;
   architecture diagrams draw themselves in (SVG `stroke-dashoffset`); hero stat
   counters count up; low ambient gradient glows fill the dark space.
4. **Glass & glow polish** (Phase 4): cards use a frosted glass surface + a
   faint cyan→violet gradient border that intensifies (with a soft glow) on
   hover. The gradient also accents section eyebrows, the active nav item,
   primary buttons, and the diagram arrows. Ember/orange stays reserved for the
   resume CTA and the "growing/learning" language.
5. **Cross-device pass** (Phase 5): verified 320→1920, safe-area insets, and
   ≥44px touch targets.

All real content is unchanged. n8n is still labelled **learning**; the process
note still reads **Currently learning**. The architecture flow diagrams, the
stack category filter, the experience timeline, self-hosted fonts, and the
portrait are all preserved.

## Palette / tokens (`css/base.css` `:root`)

| Token | Value | Notes |
|---|---|---|
| `--bg-primary` | `#080d17` | page base |
| `--text-primary` | `#eef4ff` | headings / strong |
| `--text-secondary` | `#c2cfe6` | body — ~11:1 on bg (AA+) |
| `--text-dim` | `#9aa9c4` | meta/labels — ~6.9:1 (AA) |
| `--accent-cyan` | `#00e5ff` | primary accent |
| `--accent-violet` | `#8b7bff` | second accent (~5.9:1 as text) |
| `--accent-orange` / ember | `#ff8a3d` | resume CTA + growing/learning only |
| `--grad-accent` | `linear-gradient(120deg, cyan, violet)` | eyebrows, nav, buttons, arrows, borders |
| `--glow-cyan` / `--glow-violet` | `rgba(...,0.45)` | outer hover glows (never under text) |

## Performance (Lighthouse, local `http://` server)

| | Performance | Accessibility | Best-Practices | SEO |
|---|---|---|---|---|
| **Mobile** | 95 | 100 | 100 | 100 |
| **Desktop** | 100 | 100 | 100 | 100 |

- Mobile: LCP 2.7s, CLS 0.038, TBT 100ms. Desktop: LCP 0.7s, CLS 0.012, TBT 0ms.
- Dropping the WebGL hero kept desktop performance at 100 (no canvas cost).
- These are measured on a plain local server (no compression, HTTP/1.1). The
  Vercel preview (brotli + HTTP/2 + CDN) should score the same or higher —
  re-run Lighthouse on the preview URL for the official number.

## Quality checklist (all passing)

- 0 console errors, 0 failed requests / 404s.
- axe WCAG A/AA: 0 violations (re-checked at 390 and 1440).
- No horizontal scroll at 320/360/390/414/768/1024/1440/1920.
- H1 never clips; all grids/timeline/diagrams/filter reflow to one column on mobile.
- Keyboard nav works with a visible focus ring; PDF modal opens/closes (button + Esc).
- Counters land on exact values; diagrams intact; `script.js` full size (no wipe).
- Reduced-motion: static, legible, no counter/parallax motion, still looks intentional.

## Verification (independently re-run on `main`)

Harness: `node scripts/qa.mjs` — serves the site, drives headless Chrome, and at
widths **375 / 414 / 768 / 1024 / 1280 / 1440 / 1920** screenshots the page, runs
axe-core (WCAG 2.0/2.1 A+AA), and records console errors, page errors, failed
requests, and horizontal overflow into `qa-report/`.

- **All 7 widths clean:** 0 axe violations, 0 console/page errors, 0 failed
  requests, 0px horizontal overflow.
- **Reveal + fallback confirmed:** under `prefers-reduced-motion: reduce` all 29
  `.reveal` elements render visible (0 hidden); under normal motion the 24
  below-fold reveals go from hidden → all visible after scrolling. Below-fold
  content only looks "blank" in a headless scroll-top screenshot — that is the
  capture, not the page.
- **Mobile Lighthouse (re-run):** Performance **95** · Accessibility **100** ·
  Best-Practices **100** · SEO **100**. Metrics: LCP 2.7s, CLS 0.004, TBT 100ms.
  (`qa-report/lighthouse-mobile.json`.)

## Follow-ups

- **OG preview image** (`images/og-preview.jpg`) — reviewed: it is a clean,
  on-brand node-graph card with the correct name, title, and real stats (30 FPS,
  5–20 ms, −40%). It does **not** show the removed dot-sphere, so no refresh is
  required. Optional: regenerate it to echo the current topographic-contour hero
  for exact visual parity with the live page.
- **`README.md`** — rewritten to match reality (vanilla HTML/CSS/JS + GSAP/Lenis,
  Vercel hosting, no Tailwind, no Netlify form; correct links; how to run + where
  `STACK`/`PROJECTS` data lives).
- `node_modules` still has a `--no-save` `lighthouse` install (gitignored, used by
  the QA harness). Leave it if you want to keep running audits locally; `npm
  prune` removes it.
- The `bold-overhaul` branch (local + `origin`) is fully merged into `main` and
  can be deleted whenever you like.
