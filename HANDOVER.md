# Bold Overhaul — Handover

**Status: merged and live on `main`** (Phase 1→6 commits `b2ba919`→`4d936c6`; the
`bold-overhaul` work branch is now folded into `main`). Auto-deploys to Vercel at
`malikanees.dev`. This document summarises the redesign, the design tokens,
performance, and follow-ups.

The scores and quality checklist below were **independently re-verified** on
`main` via `scripts/qa.mjs` (Puppeteer + axe-core; now 16 viewports after the
hardening pass) and a mobile Lighthouse run — see "Verification" and
"Hardening pass" below.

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

## Hardening pass (July 2026, `fix/hardening`)

A performance / correctness / responsiveness audit with **no visual redesign**.
Every claim below is measured by the harness scripts in `scripts/`
(`qa.mjs` — 16 viewports, axe, overflow, touch targets, header clipping;
`perf.mjs` — CPU+network-throttled scroll FPS; `lighthouse.mjs` — mobile +
desktop with production-parity gzip serving). Evidence: `qa-report/baseline/`
(before) vs `qa-report/final/` (after).

### Before / after

| Metric | Before | After |
|---|---|---|
| Scroll FPS @6× CPU (390×844, same-machine A/B) | 53.7 fps, 25 frames >25 ms, 12 longtasks | **59.5 fps, 2 frames >25 ms, 0 longtasks** |
| Scroll FPS @4× CPU | 59.3 fps, 3 janky frames | **60.0 fps, 0 janky frames, max frame 16.9 ms** |
| Long tasks >50 ms mid-scroll @4× | 0 | **0** |
| Mobile LCP (simulated Slow 4G + 4× CPU, gzip parity) | 2.8 s (uncompressed server overstated it) | **2.0 s** (median of 5, quiet host; 2.6 s under host load — see live numbers below) |
| Mobile CLS / TBT | 0.004 / 100 ms | **0.004 / 90–130 ms** (quiet-host runs) |
| Desktop Lighthouse | "38" (harness bug: mobile throttling silently applied) | **100** (real desktop preset) |
| Viewports tested clean | 7 (375→1920) | **16** (320→2560 + landscape + fold 280/653 + 200 % zoom), 0 overflow / 0 clipping / 0 axe / 0 touch-target issues |
| axe / console / page errors / failed requests | 0 (7 widths) | **0 (16 viewports)** |

### Bugs & logic issues found and fixed

| File | What was wrong | Fix |
|---|---|---|
| `css/base.css` | `body { background-attachment: fixed }` forced Chrome to repaint the whole 4-gradient stack every scroll frame — the single dominant low-end scroll cost | gradients moved to a fixed, composited `body::before` (screenshot-verified pixel-identical); 6× scroll went 53.7→59.5 fps |
| `css/base.css` | at 280 px (folded foldable) the nav brand (206 px, `flex-shrink:0`) + menu button overflowed and `overflow-x:hidden` silently **clipped the menu button** | brand tightens to 0.78 rem below 360 px; harness now has a fixed-header clip check |
| `css/base.css` | touch targets: brand link 206×25 px; footer "Email" 43 px wide (its inline-exemption never applied — flex items are blockified) | ≥44 px hit areas under `pointer:coarse` only; zero desktop change |
| `css/base.css` | `calc(100svh …)` had no `vh` fallback → Safari <15.4 / Firefox <101 dropped the property | fallback lines added (hero, mobile nav) |
| `css/base.css` | no `touch-action: manipulation` (300 ms double-tap-zoom delay); dead rules | added on `a, button`; dead rules removed |
| `script.js` | cursor-halo rAF loop ran forever (even with the mouse at rest) and was **not gated for `prefers-reduced-motion`** | loop self-cancels once converged; gated like every other pointer effect |
| `script.js` | card tilt read `getBoundingClientRect()` on every raw `pointermove` (fires >200 Hz) | rAF-batched: one layout read + write per frame |
| `script.js` | word-split interpolated raw text into `innerHTML` (char-split path escaped, word path didn't) | `escapeHTML()` applied |
| `script.js` | PDF-modal fallback path (no `showModal`) had no Escape-to-close | added |
| `index.html` | `og:image` was a relative URL — ignored by most OG scrapers; no `og:url` | absolute URLs |
| `scripts/lighthouse.mjs` | desktop form factor silently kept default mobile throttling → bogus desktop score 38 / 1,570 ms TBT | real desktop preset → 100 / 0 ms |
| `scripts/qa.mjs` | HTTP 4xx/5xx not counted as failed requests (`requestfailed` is network-level only); harness green never negative-tested | 4xx/5xx counted; verified exit 1 on a seeded broken-image defect |
| `scripts/perf.mjs` | trace collection ran **during** the FPS measurement, inflating jank at 6× (53 fps/26 jank traced vs 59.5/2 untraced) | FPS measured untraced; separate traced pass for the artifact |
| `scripts/*` | local servers served uncompressed → LCP overstated ~0.8 s vs production (Vercel brotli) | gzip parity serving |
| `README.md` | claimed Lenis is used — the site scrolls natively | corrected |

Also verified (no change needed): LCP element is the hero portrait;
`profile.webp` (44 KB, 720w) already matches DPR-2.625 phone rendering; font
preloads are exactly the three above-fold faces; `backdrop-filter` on
cards/header measured **zero** FPS impact at 6× once the body repaint was
fixed, so the glass look keeps its full effect on low-end devices; reveal
fallbacks (CDN blocked, reduced-motion, JS off) all leave 0 elements hidden;
no unhandled rejections, no mixed content, page stays interactive offline
after first load.

Note on older numbers in this document: the "Performance" table above
(LCP 2.7 s / CLS 0.038) predates the hardening pass and was measured on an
uncompressed local server with the pre-fix harness; the reconciled current
numbers are the ones in this section and `qa-report/final/`.

### Production (live `malikanees.dev`, post-merge)

Measured with Lighthouse 12 (simulated Slow 4G + 4× CPU for mobile, desktop
preset for desktop) against `https://malikanees.dev/` after the merge deployed.
Deploy verified: the hardened CSS is being served and HTML ships brotli
(28 KB → 7.7 KB over the wire). Seven mobile runs total:

| | Perf | A11y | Best-Practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| **Mobile** (median) | **91** (range 82–94) | 100 | 100 | 100 | 2.6–2.7 s | **0.004** | 150–240 ms |
| **Desktop** | **99** | 100 | 100 | 100 | 0.7 s | 0.011 | 10 ms |

The live-lab LCP reads ~0.6 s above the local production-parity number
(2.0 s): the simulation models a cold TLS connection to the real edge
(FCP floor ≈ 2.0 s), which no page change can remove. Preload trimming was
A/B-tested and **rejected on data** — dropping the grotesk-400/mono-400
preloads regressed FCP (1.2 → 1.5 s) and CLS (0.004 → up to 0.063) with no
LCP gain, so the three above-fold preloads stay. The only recurring layout
shift on the live page is the decorative hero SVG at 0.004.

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
