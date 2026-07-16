/**
 * script.js — Malik Anees Ahmed Portfolio
 * Cyber-Obsidian Theme · Production Build
 */

'use strict';

/* ── 0. Initialization & Utility ────────────────────────────────────────── */
document.documentElement.classList.add('js');

const REDUCE_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Security utility to prevent XSS injection
function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ── 1. Data ────────────────────────────────────────────────────────────── */

// Category metadata: order + honest "growing" flag for emerging skills.
const STACK_CATS = [
  { name: 'AI & ML' },
  { name: 'Automation & Agents', growing: true },
  { name: 'Languages' },
  { name: 'Data & Infra' },
  { name: 'Web & Mobile' },
];

const STACK = [
  { label: 'PyTorch',             cat: 'AI & ML' },
  { label: 'TensorFlow Lite',     cat: 'AI & ML' },
  { label: 'MediaPipe',           cat: 'AI & ML' },
  { label: 'YOLO11',              cat: 'AI & ML' },
  { label: 'DINOv2',              cat: 'AI & ML' },
  { label: 'InsightFace ArcFace', cat: 'AI & ML' },
  { label: 'BiLSTM / CNN',        cat: 'AI & ML' },
  { label: 'OpenCV',              cat: 'AI & ML' },
  { label: 'ONNX',                cat: 'AI & ML' },
  { label: 'Scikit-learn',        cat: 'AI & ML' },

  // Emerging — presented honestly, never overclaimed.
  { label: 'RAG Pipelines',       cat: 'Automation & Agents' },
  { label: 'n8n',                 cat: 'Automation & Agents', learning: true },

  { label: 'Python (Expert)',   cat: 'Languages' },
  { label: 'Kotlin (JDK 17)',   cat: 'Languages' },
  { label: 'C++',               cat: 'Languages' },
  { label: 'JavaScript',        cat: 'Languages' },
  { label: 'MVVM / Clean Arch', cat: 'Languages' },
  { label: 'OOP',               cat: 'Languages' },

  { label: 'FastAPI (ASGI)',     cat: 'Data & Infra' },
  { label: 'Qdrant Vector DB',   cat: 'Data & Infra' },
  { label: 'Firebase Firestore', cat: 'Data & Infra' },
  { label: 'Pandas',             cat: 'Data & Infra' },
  { label: 'NumPy',              cat: 'Data & Infra' },
  { label: 'Git',                cat: 'Data & Infra' },

  { label: 'Android SDK',     cat: 'Web & Mobile' },
  { label: 'CameraX',         cat: 'Web & Mobile' },
  { label: 'MapLibre GL JS',  cat: 'Web & Mobile' },
  { label: 'OSRM',            cat: 'Web & Mobile' },
  { label: 'Material Design', cat: 'Web & Mobile' },
  { label: 'HTML5 / CSS',     cat: 'Web & Mobile' },
  { label: 'RESTful APIs',    cat: 'Web & Mobile' },
];

const PROJECTS = [
  {
    domain:   'Vector Search',
    title:    'Event ReID Engine',
    subtitle: 'AI-Powered Guest Photo Retrieval',
    period:   'Jan 2026 – May 2026',
    role:     'Sole Creator & Lead AI Engineer',
    url:      'https://github.com/MalikAnees530/Event-Guest-ReID-Engine',
    apkUrl:   null,
    type:     'Independent Project',
    bullets: [
      '100% offline Person Re-Identification microservice for instant photo retrieval via a single query selfie.',
      'Dual-vector Reciprocal Rank Fusion (RRF): 512-D ArcFace embeddings + 768-D DINOv2 ViT body maps with 2.5× facial-weight prioritisation.',
      'FastAPI + Qdrant HNSW backend delivering 5–20 ms search latency across tens of thousands of identities.',
      'Windows file-lock race-condition fixes and median-based consistency checks to stabilise embedding scores in production.',
    ],
    tags: ['Python', 'FastAPI', 'Qdrant', 'DINOv2', 'ArcFace', 'ONNX', 'HNSW'],
    flow: [
      { title: 'Query',           items: ['Selfie'] },
      { title: 'Dual embeddings', items: ['ArcFace · 512-D', 'DINOv2 · 768-D'], parallel: true },
      { title: 'Fusion',          items: ['RRF · 2.5× facial'] },
      { title: 'Index',           items: ['Qdrant · HNSW'] },
      { title: 'Result',          items: ['Matches · 5–20 ms'], terminal: true },
    ],
  },
  {
    domain:   'Edge AI',
    title:    'Aegis Drive',
    subtitle: 'Driver Drowsiness Detection — Edge AI',
    period:   'FYP — Ongoing',
    role:     'Team Lead of 4',
    url:      null,   // repo link intentionally not shown on this card — APK only
    apkUrl:   'https://drive.google.com/file/d/1yycz499Cm_il1n5D1CWhDotc1qRkXSzc/view?usp=sharing',
    type:     'NUML Final Year Project',
    bullets: [
      'Led a 4-member team integrating a CameraX-to-MediaPipe pipeline with a 478-point 3D face mesh into a Temporal BiLSTM TFLite model at 30 FPS.',
      'Dynamic multi-tiered EAR thresholding (0.06–0.16) reduced false-positive drowsiness alerts by 40%.',
      'DND-bypass alarm system and atomic Firebase Firestore telemetry ensuring 100% data retention post-drive.',
      'Integrated MapLibre offline routing with OSRM for navigation continuity in low-connectivity driving conditions.',
    ],
    tags: ['Kotlin', 'TFLite', 'MediaPipe', 'BiLSTM', 'Firebase', 'MapLibre', 'OSRM'],
    flow: [
      { title: 'Capture', items: ['CameraX frames'] },
      { title: 'Landmark', items: ['MediaPipe · 478-pt mesh'] },
      { title: 'Infer',    items: ['BiLSTM · TFLite @30 FPS'] },
      { title: 'Decide',   items: ['Dynamic EAR · 0.06–0.16'] },
      { title: 'Act',      items: ['DND-bypass alarm', 'Firestore · 100%', 'MapLibre / OSRM'], parallel: true, terminal: true },
    ],
  },
  {
    domain:   'Medical CV',
    title:    'Dental Cavity Detection System',
    subtitle: 'AI-Driven Dental X-Ray Analysis',
    period:   'Independent Build',
    role:     'AI Developer',
    url:      'https://github.com/MalikAnees530/Dental-Cavity-Detection-System',
    apkUrl:   null,
    type:     'Independent Project',
    bullets: [
      'Custom-trained CNN to identify cavities in dental X-ray images (JPG, PNG, DICOM) with high diagnostic accuracy.',
      'Flask backend with PyTorch for model inference; preprocessing pipeline includes image resizing and tensor transformation for model compatibility.',
      'Web-based interface with drag-and-drop upload, "Analyse Image" trigger, and per-result confidence scoring.',
      'Delivers real-time results to clinicians with instant feedback, enhancing workflow efficiency in dental diagnostics.',
    ],
    tags: ['Python', 'Flask', 'PyTorch', 'CNN'],
    flow: [
      { title: 'Upload',     items: ['JPG · PNG · DICOM'] },
      { title: 'Preprocess', items: ['Resize + tensor'] },
      { title: 'Model',      items: ['PyTorch CNN'] },
      { title: 'Result',     items: ['Confidence score · Flask'], terminal: true },
    ],
  },
];

/* ── 2. DOM Builders (Optimized with DocumentFragments) ─────────────────── */

function buildStackGrid() {
  const grid   = document.getElementById('stack-grid');
  const filter = document.getElementById('stack-filter');
  if (!grid) return;

  const cats = STACK_CATS.filter(c => STACK.some(s => s.cat === c.name));
  const frag = document.createDocumentFragment();

  cats.forEach(catMeta => {
    const cat = catMeta.name;
    const group = document.createElement('div');
    group.className = 'stack-group reveal';
    group.setAttribute('role', 'listitem');
    group.dataset.cat = cat;

    const label = document.createElement('p');
    label.className = 'stack-cat';
    label.textContent = cat;
    if (catMeta.growing) {
      const badge = document.createElement('span');
      badge.className   = 'stack-cat__badge';
      badge.textContent = 'growing';
      label.appendChild(badge);
    }
    group.appendChild(label);

    const items = document.createElement('div');
    items.className = 'stack-items';

    STACK.filter(s => s.cat === cat).forEach(s => {
      const chip = document.createElement('span');
      chip.className = s.learning ? 'stack-chip stack-chip--learning' : 'stack-chip';
      chip.textContent = s.label;
      if (s.learning) {
        const tag = document.createElement('span');
        tag.className   = 'chip-tag';
        tag.textContent = 'learning';
        chip.appendChild(tag);
      }
      items.appendChild(chip);
    });

    group.appendChild(items);
    frag.appendChild(group);
  });

  grid.appendChild(frag);
  grid.setAttribute('aria-busy', 'false');

  // Filter controls — real buttons, keyboard-accessible.
  if (filter) {
    const groups = Array.from(grid.querySelectorAll('.stack-group'));
    const makeBtn = (labelText, catValue, pressed) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-chip' + (pressed ? ' is-active' : '');
      btn.textContent = labelText;
      btn.dataset.filter = catValue;
      btn.setAttribute('aria-pressed', String(pressed));
      return btn;
    };

    const ffrag = document.createDocumentFragment();
    ffrag.appendChild(makeBtn('All', '__all__', true));
    cats.forEach(c => ffrag.appendChild(makeBtn(c.name, c.name, false)));
    filter.appendChild(ffrag);

    const buttons = Array.from(filter.querySelectorAll('.filter-chip'));
    filter.addEventListener('click', e => {
      const btn = e.target.closest('.filter-chip');
      if (!btn) return;
      const val = btn.dataset.filter;
      buttons.forEach(b => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      groups.forEach(g => {
        const show = val === '__all__' || g.dataset.cat === val;
        g.hidden = !show;
      });
    });
  }
}

function buildFlow(project, pIndex = 0) {
  // Accessible summary of the whole pipeline for screen readers.
  const aria = project.title + ' architecture: ' +
    project.flow.map(s => s.title + ' (' + s.items.join(', ') + ')').join(' → ') + '.';

  const stagesHTML = project.flow.map((stage, i) => {
    const items = stage.items
      .map(it => `<span class="flow__node${stage.terminal ? ' flow__node--out' : ''}">${escapeHTML(it)}</span>`)
      .join('');
    // Inline SVG arrow — a single stroked path so it can "draw" itself in
    // (stroke-dashoffset) on scroll. Natural state is fully drawn, so no-JS /
    // reduced-motion users always see it complete. Stroke is a cyan→violet
    // gradient (Phase 4 diagram highlight); id is unique per arrow.
    const gid = `flowgrad-${pIndex}-${i}`;
    const arrow = i < project.flow.length - 1
      ? '<span class="flow__arrow" aria-hidden="true">' +
          '<svg viewBox="0 0 24 12" fill="none">' +
            `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0">` +
              '<stop offset="0" stop-color="#00e5ff" />' +
              '<stop offset="1" stop-color="#8b7bff" />' +
            '</linearGradient></defs>' +
            `<path d="M1 6 H16 M12 2 L16 6 L12 10" stroke="url(#${gid})" ` +
            'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />' +
          '</svg>' +
        '</span>'
      : '';
    return `<div class="flow__stage">
        <span class="flow__label">${escapeHTML(stage.title)}</span>
        <div class="flow__nodes${stage.parallel ? ' flow__nodes--parallel' : ''}">${items}</div>
      </div>${arrow}`;
  }).join('');

  return `<div class="flow" role="img" aria-label="${escapeHTML(aria)}">${stagesHTML}</div>`;
}

function buildProjectGrid() {
  const grid = document.getElementById('project-grid');
  if (!grid) return;

  const frag = document.createDocumentFragment();

  PROJECTS.forEach((p, pIndex) => {
    const card = document.createElement('div');
    card.className = 'project-card reveal';
    card.setAttribute('role', 'listitem');

    const apkButton = p.apkUrl
      ? `<a class="button button-apk" href="${escapeHTML(p.apkUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Download ${escapeHTML(p.title)} APK">⬇ Download APK</a>`
      : '';
    const ghButton = p.url
      ? `<a class="button button-secondary project-card__link" href="${escapeHTML(p.url)}" target="_blank" rel="noopener noreferrer">View on GitHub →</a>`
      : '';

    card.innerHTML = `
      <header class="project-card__header">
        <span class="project-card__domain">${escapeHTML(p.domain)}</span>
        <div class="project-card__titles">
          <h3>${escapeHTML(p.title)}</h3>
          <p class="project-card__subtitle">${escapeHTML(p.subtitle)}</p>
        </div>
      </header>
      <p class="project-card__meta">
        <span class="project-card__type">${escapeHTML(p.type)}</span>
        <span class="project-card__sep" aria-hidden="true">·</span>
        <span class="project-card__period">${escapeHTML(p.period)}</span>
        <span class="project-card__sep" aria-hidden="true">·</span>
        <span class="project-card__role">${escapeHTML(p.role)}</span>
      </p>
      ${buildFlow(p, pIndex)}
      <ul class="project-card__bullets" aria-label="Key highlights">
        ${p.bullets.map(b => `<li>${escapeHTML(b)}</li>`).join('\n        ')}
      </ul>
      <div class="project-card__tags" aria-label="Technologies used">
        ${p.tags.map(t => `<span class="project-tag">${escapeHTML(t)}</span>`).join('\n        ')}
      </div>
      <div class="project-card__actions">
        ${ghButton}${apkButton}
      </div>
    `;

    frag.appendChild(card);
  });

  grid.appendChild(frag);
  grid.setAttribute('aria-busy', 'false');
}

/* ── 3. Hero Texture Parallax — subtle pointer drift on the contour layer ── */

function initHeroParallax() {
  // Quiet, tasteful only: nudge the topographic texture a few px toward the
  // pointer. No orbiting, no drag, no dense particles. Desktop pointers only;
  // touch and reduced-motion users get the static texture.
  if (REDUCE_MOTION || window.matchMedia('(pointer: coarse)').matches) return;

  const topo = document.querySelector('.hero-topo');
  const hero = document.getElementById('home');
  if (!topo || !hero) return;

  const MAX = 14; // px of drift at the viewport edge — deliberately small
  let raf = null;

  window.addEventListener('mousemove', e => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = null;
      const nx = (e.clientX / window.innerWidth  - 0.5) * 2;  // -1 → 1
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      // move opposite the pointer for a gentle depth feel
      topo.style.setProperty('--px', (-nx * MAX).toFixed(1) + 'px');
      topo.style.setProperty('--py', (-ny * MAX).toFixed(1) + 'px');
    });
  }, { passive: true });
}

/* ── 4. Cursor Halo ─────────────────────────────────────────────────────── */

function initCursorHalo() {
  const halo = document.getElementById('cursor-halo');
  if (!halo) return;
  // Gated off for touch AND reduced-motion, like every other pointer effect.
  if (REDUCE_MOTION || window.matchMedia('(pointer: coarse)').matches) {
    halo.style.display = 'none';
    return;
  }

  let mx = window.innerWidth  / 2;
  let my = window.innerHeight / 2;
  let cx = mx, cy = my;
  let raf = null;

  // Single self-cancelling loop: runs only while the halo is still converging
  // on the pointer, then idles (no per-frame work while the mouse is at rest).
  const step = () => {
    cx += (mx - cx) * 0.10;
    cy += (my - cy) * 0.10;
    if (Math.abs(mx - cx) < 0.5 && Math.abs(my - cy) < 0.5) {
      cx = mx; cy = my;
      raf = null;
    } else {
      raf = requestAnimationFrame(step);
    }
    halo.style.transform = `translate3d(${cx - 200}px, ${cy - 200}px, 0)`;
  };

  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    if (raf === null) raf = requestAnimationFrame(step);
  }, { passive: true });
}

/* ── 5. GSAP Animations — staged hero load + scroll reveals ──────────────── */

function initAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  // Word split (headings / eyebrows).
  document.querySelectorAll('[data-split="words"]').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words
      .map(w =>
        `<span class="word-wrap" style="display:inline-block;overflow:hidden">` +
        `<span class="word-inner" style="display:inline-block">${escapeHTML(w)}</span></span>`
      )
      .join(' ');

    const inHero = !!el.closest('#home');
    gsap.from(el.querySelectorAll('.word-inner'), {
      yPercent: 105,
      opacity:   0,
      duration:  0.55,
      stagger:   0.035,
      ease:      'power3.out',
      delay:     inHero ? 0.05 : 0,
      scrollTrigger: inHero ? undefined : { trigger: el, start: 'top 92%', once: true },
    });
  });

  // Char split (hero title) — resolves after the graph begins converging.
  // Words are kept unbreakable so wrapping matches the plain text — prevents CLS.
  document.querySelectorAll('[data-split="chars"]').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words
      .map(word => {
        const inner = word.split('')
          .map(c =>
            `<span class="char-wrap" style="display:inline-block;overflow:hidden">` +
            `<span class="char-inner" style="display:inline-block">${escapeHTML(c)}</span></span>`
          )
          .join('');
        return `<span class="char-word" style="display:inline-block;white-space:nowrap">${inner}</span>`;
      })
      .join(' ');

    gsap.from(el.querySelectorAll('.char-inner'), {
      yPercent: 110,
      rotateX:   40,
      opacity:    0,
      duration:   0.7,
      stagger:   0.03,
      ease:      'expo.out',
      delay:     0.15,
    });
  });

  // Staged hero UI fade — sequenced after the title.
  const heroReveals = Array.from(document.querySelectorAll('#home .reveal'));
  if (heroReveals.length) {
    gsap.set(heroReveals, { opacity: 0, y: 24 });
    gsap.to(heroReveals, {
      opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out', delay: 0.5,
    });
  }

  // Scroll reveals (everything outside the hero) — cinematic, staggered,
  // directional. Group siblings inside a section container so a whole grid
  // rises together in sequence rather than each card firing on its own.
  //
  // fromTo (NOT from): from() relies on reading the element's current value
  // as the destination at lazy init — with ScrollTrigger's refresh cycle that
  // re-read can pick up the already-applied from-state, freezing the transform
  // at its offset while opacity animates (measured: cards faded in stuck at
  // y=52, then snapped into place — visibly clipping whatever sat below them).
  // Explicit end values can't be corrupted. clearProps on complete restores
  // the cards' CSS :hover transform (inline transform would override it).
  const revealFromTo = (targets, fromVars, toVars) => gsap.fromTo(targets, fromVars, {
    ...toVars,
    immediateRender: true,
    onComplete: () => gsap.set(targets, { clearProps: 'transform,opacity' }),
  });

  const grouped = new Set();
  const REVEAL_GROUPS = [
    '.about-grid', '.timeline-vert', '.process-grid', '.stack-grid',
    '.project-grid', '.cert-grid', '.contact-grid', '.references-grid',
  ];
  REVEAL_GROUPS.forEach(sel => {
    document.querySelectorAll(sel).forEach(container => {
      const items = Array.from(container.querySelectorAll(':scope > .reveal'));
      // The "Currently learning" note trails the process grid as the last
      // stagger item ON THE SAME trigger. With its own trigger it could settle
      // while step 04 was still rising 52px into place, transiently overlapping
      // the card's tags (measured -5.7px at 834w mid-animation).
      if (sel === '.process-grid') {
        const note = container.parentElement.querySelector('.process-note');
        if (note) items.push(note);
      }
      if (!items.length) return;
      items.forEach(i => grouped.add(i));
      revealFromTo(items,
        { y: 52, opacity: 0, scale: 0.985 },
        {
          y: 0, opacity: 1, scale: 1,
          duration: 0.8,
          stagger:  0.12,
          ease:     'power3.out',
          scrollTrigger: { trigger: container, start: 'top 84%', once: true },
        });
    });
  });

  // Leftover reveals not inside a grouped container (e.g. process-note,
  // references-block, section headings that carry .reveal).
  document.querySelectorAll('.reveal').forEach(el => {
    if (el.closest('#home') || grouped.has(el)) return; // hero + grouped handled
    revealFromTo(el,
      { y: 40, opacity: 0 },
      {
        y: 0, opacity: 1,
        duration: 0.85,
        ease:     'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
  });

  // Stack chip stagger.
  document.querySelectorAll('.stack-group').forEach(group => {
    const chips = group.querySelectorAll('.stack-chip');
    revealFromTo(chips,
      { scale: 0.82, opacity: 0 },
      {
        scale: 1, opacity: 1,
        duration: 0.4,
        stagger:  0.035,
        ease:     'back.out(1.5)',
        scrollTrigger: { trigger: group, start: 'top 92%', once: true },
      });
  });

  // Architecture diagrams draw themselves in: stages rise in sequence, then the
  // connecting arrows stroke themselves left→right (data flowing the pipeline).
  document.querySelectorAll('.flow').forEach(flow => {
    const stages = flow.querySelectorAll('.flow__stage');
    const arrows = flow.querySelectorAll('.flow__arrow svg path');
    const tl = gsap.timeline({
      scrollTrigger: { trigger: flow, start: 'top 85%', once: true },
    });
    tl.from(stages, {
      opacity: 0, y: 14, duration: 0.4, stagger: 0.1, ease: 'power2.out',
    });
    if (arrows.length) {
      // dasharray is 40 in CSS; from 40→0 draws each arrow. gsap.from lands on
      // the natural (fully drawn) state, so a failed/absent tween leaves them drawn.
      tl.from(arrows, {
        strokeDashoffset: 40, duration: 0.4, stagger: 0.1, ease: 'power1.inOut',
      }, 0.2);
    }
  });
}

/* ── 5b. Card 3D tilt (desktop pointers only) ───────────────────────────── */

function initCardTilt() {
  // Off for touch and reduced-motion users — a mouse-only flourish.
  if (REDUCE_MOTION || window.matchMedia('(pointer: coarse)').matches) return;

  const MAX = 5; // degrees
  document.querySelectorAll('.project-card, .cert-card').forEach(card => {
    card.classList.add('tilt');
    // rAF-batched: pointermove can fire far above frame rate; do the layout
    // read (getBoundingClientRect) + style write at most once per frame.
    let raf = null;
    let lastX = 0, lastY = 0;
    card.addEventListener('pointermove', e => {
      lastX = e.clientX; lastY = e.clientY;
      if (raf !== null) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        const r = card.getBoundingClientRect();
        const px = (lastX - r.left) / r.width  - 0.5;
        const py = (lastY - r.top)  / r.height - 0.5;
        card.style.transform =
          `perspective(900px) rotateX(${(-py * MAX).toFixed(2)}deg) rotateY(${(px * MAX).toFixed(2)}deg) translateY(-4px)`;
      });
    });
    card.addEventListener('pointerleave', () => {
      if (raf !== null) { cancelAnimationFrame(raf); raf = null; }
      card.style.transform = '';
    });
  });
}

/* ── 6. Nav Spy ─────────────────────────────────────────────────────────── */

function initNavSpy() {
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const links    = Array.from(document.querySelectorAll('.nav-link'));
  if (!sections.length || !links.length) return;

  const activate = id => {
    links.forEach(l => l.classList.remove('is-active'));
    const target = links.find(l => l.getAttribute('href') === `#${id}`);
    if (target) target.classList.add('is-active');
  };

  const observer = new IntersectionObserver(
    entries => {
      const visible = entries
        .filter(e => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible.length) activate(visible[0].target.id);
    },
    { threshold: [0.1, 0.3, 0.5], rootMargin: '-15% 0px -45% 0px' }
  );

  sections.forEach(s => observer.observe(s));
}

/* ── 7. Mobile Menu Toggle ──────────────────────────────────────────────── */

function initMobileMenu() {
  const toggle = document.querySelector('.menu-toggle');
  const panel  = document.getElementById('primary-nav');
  if (!toggle || !panel) return;

  const setOpen = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
    panel.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  panel.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener('click', e => {
    if (
      toggle.getAttribute('aria-expanded') === 'true' &&
      !toggle.contains(e.target) &&
      !panel.contains(e.target)
    ) {
      setOpen(false);
    }
  });
}

/* ── 8. PDF Modal ───────────────────────────────────────────────────────── */

function initPdfModal() {
  const modal   = document.getElementById('pdf-modal');
  const openers = document.querySelectorAll('[data-open-pdf]');
  const closers = document.querySelectorAll('[data-close-pdf]');
  if (!modal) return;

  if (typeof modal.showModal !== 'function') {
    modal.setAttribute('open', '');
    modal.style.display = 'none';
    openers.forEach(btn => btn.addEventListener('click', () => { modal.style.display = 'flex'; }));
    closers.forEach(btn => btn.addEventListener('click', () => { modal.style.display = 'none'; }));
    // Native <dialog> closes on Escape for free — mirror it in the fallback.
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal.style.display === 'flex') modal.style.display = 'none';
    });
    return;
  }

  openers.forEach(btn => btn.addEventListener('click', () => modal.showModal()));
  closers.forEach(btn => btn.addEventListener('click', () => modal.close()));

  modal.addEventListener('click', e => {
    const r = modal.getBoundingClientRect();
    if (
      e.clientX < r.left || e.clientX > r.right ||
      e.clientY < r.top  || e.clientY > r.bottom
    ) {
      modal.close();
    }
  });
}

/* ── 9. Header Scroll Shadow ─────────────────────────────────────────────── */

function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
      ticking = false;
    });
  }, { passive: true });
}

/* ── 10. Boot & Safety Fallbacks ────────────────────────────────────────── */

function boot() {
  document.body.classList.add('is-ready');

  buildStackGrid();
  buildProjectGrid();

  const afterLoad = () => {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !REDUCE_MOTION) {
      initAnimations();
    } else {
      // SAFETY FALLBACK: GSAP missing (adblock/network) or reduced motion —
      // force every hidden element visible so nothing stays blank.
      document.querySelectorAll('.reveal').forEach(el => {
        el.style.opacity   = '1';
        el.style.transform = 'none';
      });
    }
  };

  if (document.readyState === 'complete') {
    afterLoad();
  } else {
    window.addEventListener('load', afterLoad, { once: true });
  }

  initCursorHalo();
  initHeroParallax();
  initNavSpy();
  initMobileMenu();
  initPdfModal();
  initHeaderScroll();
  initCardTilt();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
