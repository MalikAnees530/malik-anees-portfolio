# Malik Anees Ahmed — Portfolio

A single-page portfolio for an **AI engineer (computer vision · LLM applications ·
full-stack · Android)**. Dark, engineered aesthetic with smooth native scroll and
orchestrated, reduced-motion-safe animation. No build step — static files deployed
straight to Vercel.

**Live:** https://malikanees.dev

## Tech stack

- **HTML / CSS / vanilla JS** — no framework, no bundler. (`package.json` lists only
  dev QA tooling; there is no Tailwind and no runtime dependency.)
- **GSAP + ScrollTrigger** for motion (loaded via CDN, `defer`); scrolling itself is
  native (no Lenis / scroll-hijacking). All motion is gated behind
  `prefers-reduced-motion`; a safety fallback force-shows every `.reveal` element if
  GSAP fails or motion is reduced.
- **Loading screen** (`#preloader`): CSS-animated, so it stays smooth while the page
  loads. JS feeds it real progress (DOM, fonts, portrait, window load) and holds it
  1.6 s on a first visit, 0.7 s on repeat visits in the same tab, and never longer than
  3.2 s. A CSS failsafe removes it after 4.5 s even if `script.js` never runs.
- **Motion layer:** hero intro timeline, rotating role line, portrait "face-ID" scan
  overlay, skills ribbon, scroll-progress bar (CSS scroll timeline, no JS), timeline
  rails and pointer-only spotlight/magnetic effects. Decorative loops are removed (not
  just paused) while off-screen so they cost nothing during scroll.
- **Self-hosted fonts** (`fonts/`): Space Grotesk (display) + IBM Plex Mono (data/mono).
- **Vercel** hosting (auto-deploy from `main`). There is no contact form — contact is via
  `mailto:` / `tel:` and profile links.

## Project structure

```
index.html          Single page: #home #about #experience #process #stack
                    #projects #certifications #contact + header/footer + PDF <dialog>
css/base.css        One consolidated stylesheet. Design tokens live in :root.
script.js           Vanilla JS ('use strict'). Builds the Stack + Projects grids and the
                    skills ribbon from the STACK / PROJECTS data objects; runs the loading
                    screen, hero intro, reveals, cursor halo, nav spy, mobile menu, PDF
                    modal, and the reduced-motion fallback.
fonts/              6 self-hosted woff2 files.
images/             profile.jpg/.webp, og-preview.jpg, cert assets.
scripts/qa.mjs      QA harness (see below).
```

## Editing content (no layout changes needed)

Content data lives at the top of `script.js`:

- **`STACK`** — the filterable skill matrix (categories + `learning`/`growing` flags).
  Keep emerging skills honestly flagged (e.g. n8n = *learning*); do not upgrade them.
- **`PROJECTS`** — the project showcase (title, summary, architecture-flow diagram, links).

Design tokens (colors, type scale, spacing, motion) live in `css/base.css` `:root` — edit
there rather than hard-coding values in components. See `HANDOVER.md` for the token table.

## Run locally

```bash
# any static server works, e.g.
python -m http.server 8000
# then open http://localhost:8000
```

## QA / verification

Dev-only tooling (`puppeteer-core`, `axe-core`, and a local `lighthouse`) drives the checks:

```bash
node scripts/qa.mjs         # 16 viewports (320→2560 + landscape/foldable/zoom): screenshots,
                            # axe-core, console/404/overflow, touch targets, header clipping
node scripts/perf.mjs       # CPU (4x/6x) + network throttled scroll-FPS harness
node scripts/lighthouse.mjs # mobile + desktop Lighthouse (production-parity gzip)
```

Last verified Lighthouse results (mobile, previous release): **Performance 95 · Accessibility 100 ·
Best-Practices 100 · SEO 100**; axe-core 0 violations; 0 console errors; no horizontal
scroll 375→1920.

## Author

**Malik Anees Ahmed** — AI Engineer (Computer Vision · LLM Applications), Islamabad, Pakistan
📧 malikaneesahmed530@gmail.com · 🔗 [LinkedIn](https://www.linkedin.com/in/malikaneesahmed/) · [GitHub](https://github.com/MalikAnees530)

Licensed under the MIT License.
