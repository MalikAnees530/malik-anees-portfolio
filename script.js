/**
 * script.js — Malik Anees Portfolio
 *
 * FIXES APPLIED (original):
 *  F1. document.documentElement.classList.add('js') — FIRST statement.
 *  F2. aria-busy cleared after buildStackGrid() and buildProjectGrid().
 *  F3. Three.js: single LineSegments + pre-allocated Float32Array (no per-frame GC).
 *  F4. Cursor halo offset 200px each axis (CSS fixed to 400×400px in main.css).
 *  F5. document.body.classList.add('is-ready') added in boot().
 *  F6. Particle + line colours brightened for contrast on dark canvas.
 *  F7. window.onload replaces polling retry loop for dep readiness.
 *
 * NEW IN THIS VERSION:
 *  N1. PROJECTS[1] (Aegis Drive) gains `apkUrl` field for APK download.
 *  N2. buildProjectGrid() renders `.project-card__actions` wrapper containing
 *      both the GitHub link and the APK download button (when apkUrl exists).
 *      Fixes: old code placed the link as a bare sibling, with no flex wrapper,
 *      causing the button to sit outside the card's flex flow.
 *  N3. Removed unused `p.type` from card template (was duplicating p.type label).
 *
 * Sections:
 *  0.  Data  (STACK, PROJECTS)
 *  1.  Stack Grid
 *  2.  Project Grid
 *  3.  Three.js Canvas
 *  4.  Cursor Halo
 *  5.  GSAP Scroll Animations
 *  6.  Nav Spy
 *  7.  Mobile Menu Toggle
 *  8.  PDF Modal
 *  9.  Header Scroll Shadow
 * 10.  Smooth Scroll (Safari fallback)
 * 11.  Boot
 */

'use strict';

/* FIX F1 — must be the very first executable statement */
document.documentElement.classList.add('js');

/* ── 0. Data ────────────────────────────────────────────────────────────── */

const STACK = [
  // AI & Machine Learning
  { label: 'PyTorch',             cat: 'AI & ML' },
  { label: 'TensorFlow Lite',     cat: 'AI & ML' },
  { label: 'MediaPipe',           cat: 'AI & ML' },
  { label: 'YOLO11',              cat: 'AI & ML' },
  { label: 'DINOv2',              cat: 'AI & ML' },
  { label: 'InsightFace ArcFace', cat: 'AI & ML' },
  { label: 'BiLSTM / CNN',        cat: 'AI & ML' },
  { label: 'OpenCV',              cat: 'AI & ML' },
  { label: 'ONNX',                cat: 'AI & ML' },
  { label: 'RAG Pipelines',       cat: 'AI & ML' },
  { label: 'Scikit-learn',        cat: 'AI & ML' },

  // Languages & Architecture
  { label: 'Python (Expert)',     cat: 'Languages' },
  { label: 'Kotlin (JDK 17)',     cat: 'Languages' },
  { label: 'C++',                 cat: 'Languages' },
  { label: 'JavaScript',          cat: 'Languages' },
  { label: 'MVVM / Clean Arch',   cat: 'Languages' },
  { label: 'OOP',                 cat: 'Languages' },

  // Data & Infrastructure
  { label: 'FastAPI (ASGI)',       cat: 'Data & Infra' },
  { label: 'Qdrant Vector DB',     cat: 'Data & Infra' },
  { label: 'Firebase Firestore',   cat: 'Data & Infra' },
  { label: 'Pandas',               cat: 'Data & Infra' },
  { label: 'NumPy',                cat: 'Data & Infra' },
  { label: 'Git',                  cat: 'Data & Infra' },

  // Web & Mobile
  { label: 'Android SDK',          cat: 'Web & Mobile' },
  { label: 'CameraX',              cat: 'Web & Mobile' },
  { label: 'MapLibre GL JS',       cat: 'Web & Mobile' },
  { label: 'OSRM',                 cat: 'Web & Mobile' },
  { label: 'Material Design 3',    cat: 'Web & Mobile' },
  { label: 'HTML5 / CSS',          cat: 'Web & Mobile' },
  { label: 'RESTful APIs',         cat: 'Web & Mobile' },
];

const PROJECTS = [
  {
    num:      '01',
    title:    'Event ReID Engine',
    subtitle: 'AI-Powered Guest Photo Retrieval',
    period:   'Jan 2026 – May 2026',
    role:     'Sole Creator & Lead AI Engineer',
    url:      'https://github.com/MalikAnees530/Event-Guest-ReID-Engine',
    apkUrl:   null, // no APK for this project
    type:     'Independent Project',
    bullets: [
      '100% offline Person Re-Identification microservice for instant photo retrieval via a single query selfie.',
      'Dual-vector Reciprocal Rank Fusion (RRF): 512-D ArcFace embeddings + 768-D DINOv2 ViT body maps with 2.5× facial-weight prioritisation.',
      'FastAPI + Qdrant HNSW backend delivering 5–20 ms search latency across tens of thousands of identities.',
      'Windows file-lock race-condition fixes and median-based consistency checks to stabilise embedding scores in production.',
    ],
    tags: ['Python', 'FastAPI', 'Qdrant', 'DINOv2', 'ArcFace', 'ONNX', 'HNSW'],
  },
  {
    num:      '02',
    title:    'Aegis Drive',
    subtitle: 'Driver Drowsiness Detection — Edge AI',
    period:   'FYP — Ongoing',
    role:     'Team Lead & Developer',
    url:      'https://github.com/MalikAnees530/Aegis-Drive-App',
    /* N1: APK download link for Aegis Drive */
    apkUrl:   'https://drive.google.com/file/d/1yycz499Cm_il1n5D1CWhDotc1qRkXSzc/view?usp=sharing',
    type:     'NUML Final Year Project',
    bullets: [
      'Led a 4-member team integrating a CameraX-to-MediaPipe pipeline with a 478-point 3D face mesh into a Temporal BiLSTM TFLite model at 30 FPS.',
      'Dynamic multi-tiered EAR thresholding (0.06–0.16) reduced false-positive drowsiness alerts by 40%.',
      'DND-bypass alarm system and atomic Firebase Firestore telemetry ensuring 100% data retention post-drive.',
      'Integrated MapLibre offline routing with OSRM for navigation continuity in low-connectivity driving conditions.',
    ],
    tags: ['Kotlin', 'TFLite', 'MediaPipe', 'BiLSTM', 'Firebase', 'MapLibre', 'OSRM'],
  },
];

/* ── 1. Stack Grid ──────────────────────────────────────────────────────── */

function buildStackGrid() {
  const grid = document.getElementById('stack-grid');
  if (!grid) return;

  const cats = STACK.reduce((acc, s) => {
    if (!acc.includes(s.cat)) acc.push(s.cat);
    return acc;
  }, []);

  const frag = document.createDocumentFragment();

  cats.forEach(cat => {
    const group = document.createElement('div');
    group.className = 'stack-group reveal';
    group.setAttribute('role', 'listitem');

    const label = document.createElement('p');
    label.className   = 'stack-cat';
    label.textContent = cat;
    group.appendChild(label);

    const items = document.createElement('div');
    items.className = 'stack-items';

    STACK
      .filter(s => s.cat === cat)
      .forEach(s => {
        const chip = document.createElement('span');
        chip.className   = 'stack-chip';
        chip.textContent = s.label;
        items.appendChild(chip);
      });

    group.appendChild(items);
    frag.appendChild(group);
  });

  grid.appendChild(frag);

  /* FIX F2 — clear aria-busy so screen readers stop announcing "loading" */
  grid.setAttribute('aria-busy', 'false');
}

/* ── 2. Project Grid ────────────────────────────────────────────────────── */

function buildProjectGrid() {
  const grid = document.getElementById('project-grid');
  if (!grid) return;

  const frag = document.createDocumentFragment();

  PROJECTS.forEach(p => {
    const card = document.createElement('article');
    card.className = 'project-card reveal';
    card.setAttribute('role', 'listitem');

    /*
     * N2: GitHub link + optional APK button are now wrapped in
     * .project-card__actions (flex row) so they sit correctly inside
     * the card's flex column layout and benefit from .project-card__actions CSS.
     */
    const apkButton = p.apkUrl
      ? `<a
           class="button button-apk"
           href="${p.apkUrl}"
           target="_blank"
           rel="noopener noreferrer"
           aria-label="Download AegisDrive APK from Google Drive (opens in new tab)"
         >⬇ Download AegisDrive.apk</a>`
      : '';

    card.innerHTML = `
      <header class="project-card__header">
        <span class="project-card__index" aria-hidden="true">${p.num}</span>
        <div class="project-card__titles">
          <h3>${p.title}</h3>
          <p class="project-card__subtitle">${p.subtitle}</p>
        </div>
      </header>
      <p class="project-card__meta">
        <span class="project-card__type">${p.type}</span>
        <span class="project-card__sep" aria-hidden="true">·</span>
        <span class="project-card__period">${p.period}</span>
        <span class="project-card__sep" aria-hidden="true">·</span>
        <span class="project-card__role">${p.role}</span>
      </p>
      <ul class="project-card__bullets" aria-label="Key highlights">
        ${p.bullets.map(b => `<li>${b}</li>`).join('\n        ')}
      </ul>
      <div class="project-card__tags" aria-label="Technologies used">
        ${p.tags.map(t => `<span class="project-tag">${t}</span>`).join('\n        ')}
      </div>
      <div class="project-card__actions">
        <a
          class="button button-secondary project-card__link"
          href="${p.url}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View ${p.title} source code on GitHub (opens in new tab)"
        >View on GitHub →</a>
        ${apkButton}
      </div>
    `;

    frag.appendChild(card);
  });

  grid.appendChild(frag);

  /* FIX F2 */
  grid.setAttribute('aria-busy', 'false');
}

/* ── 3. Three.js Canvas (interactive node field) ────────────────────────── */

function initCanvas() {
  const canvas = document.getElementById('canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  /* Renderer */
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);

  /* Scene & Camera */
  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 30;

  /* ── Particle nodes ── */
  const COUNT     = window.innerWidth < 600 ? 55 : 110;
  const positions  = new Float32Array(COUNT * 3);
  const velocities = [];

  for (let i = 0; i < COUNT; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 80;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 50;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
    velocities.push({
      x: (Math.random() - 0.5) * 0.016,
      y: (Math.random() - 0.5) * 0.016,
    });
  }

  const ptGeo = new THREE.BufferGeometry();
  ptGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  if (ptGeo.attributes.position.setUsage) {
    ptGeo.attributes.position.setUsage(THREE.DynamicDrawUsage);
  }

  /* FIX F6 — was #1e3a5f (virtually invisible against dark bg) */
  const ptMat  = new THREE.PointsMaterial({
    color:       0x007ab0,
    size:        0.32,
    transparent: true,
    opacity:     0.8,
  });
  const ptMesh = new THREE.Points(ptGeo, ptMat);
  scene.add(ptMesh);

  /* ── FIX F3: Connection lines — single LineSegments, zero per-frame allocation ── */
  const MAX_PAIRS    = Math.floor(COUNT * (COUNT - 1) / 2);
  const linePosArray = new Float32Array(MAX_PAIRS * 6);
  const linePosAttr  = new THREE.BufferAttribute(linePosArray, 3);
  if (linePosAttr.setUsage) {
    linePosAttr.setUsage(THREE.DynamicDrawUsage);
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', linePosAttr);

  const lineMat = new THREE.LineBasicMaterial({
    color:       0x0099c8, /* FIX F6 — was 0x1e3a5f, invisible */
    transparent: true,
    opacity:     0.18,
  });

  const lineSegments = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(lineSegments);

  const LINK_DIST = 18;

  function buildLines() {
    const pos = ptGeo.attributes.position.array;
    let   idx = 0;

    for (let a = 0; a < COUNT; a++) {
      const ax = pos[a * 3], ay = pos[a * 3 + 1], az = pos[a * 3 + 2];
      for (let b = a + 1; b < COUNT; b++) {
        const dx = ax - pos[b * 3];
        const dy = ay - pos[b * 3 + 1];
        const dz = az - pos[b * 3 + 2];
        if (dx * dx + dy * dy + dz * dz < LINK_DIST * LINK_DIST) {
          linePosArray[idx++] = ax;
          linePosArray[idx++] = ay;
          linePosArray[idx++] = az;
          linePosArray[idx++] = pos[b * 3];
          linePosArray[idx++] = pos[b * 3 + 1];
          linePosArray[idx++] = pos[b * 3 + 2];
        }
      }
    }

    lineGeo.setDrawRange(0, idx / 3);
    linePosAttr.needsUpdate = true;
  }

  /* ── Mouse parallax ── */
  let mouseX = 0, mouseY = 0;
  window.addEventListener('mousemove', e => {
    mouseX = (e.clientX / window.innerWidth  - 0.5) * 0.4;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 0.4;
  }, { passive: true });

  /* ── Resize ── */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    }, 120);
  }, { passive: true });

  /* ── Reduced motion check ── */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    buildLines();
    renderer.render(scene, camera);
    return;
  }

  /* ── Animation loop ── */
  let frame = 0;

  function animate() {
    requestAnimationFrame(animate);

    const pos = ptGeo.attributes.position.array;
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3]     += velocities[i].x;
      pos[i * 3 + 1] += velocities[i].y;
      if (Math.abs(pos[i * 3])     > 40) velocities[i].x *= -1;
      if (Math.abs(pos[i * 3 + 1]) > 25) velocities[i].y *= -1;
    }
    ptGeo.attributes.position.needsUpdate = true;

    if (++frame % 6 === 0) buildLines();

    scene.rotation.y += (mouseX - scene.rotation.y) * 0.025;
    scene.rotation.x += (-mouseY - scene.rotation.x) * 0.025;

    renderer.render(scene, camera);
  }

  buildLines();
  animate();
}

/* ── 4. Cursor Halo ─────────────────────────────────────────────────────── */

function initCursorHalo() {
  const halo = document.getElementById('cursor-halo');
  /* Skip on touch-only devices */
  if (!halo || window.matchMedia('(pointer: coarse)').matches) {
    if (halo) halo.style.display = 'none';
    return;
  }

  let mx = window.innerWidth  / 2;
  let my = window.innerHeight / 2;
  let cx = mx;
  let cy = my;

  window.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
  }, { passive: true });

  /*
   * FIX F4: CSS halo is now 400×400px (fixed in main.css).
   * Offset = 400 / 2 = 200 → centres the halo perfectly on the cursor.
   */
  (function loop() {
    cx += (mx - cx) * 0.10;
    cy += (my - cy) * 0.10;
    halo.style.transform = `translate(${cx - 200}px, ${cy - 200}px)`;
    requestAnimationFrame(loop);
  })();
}

/* ── 5. GSAP Scroll Animations ──────────────────────────────────────────── */

function initAnimations() {
  if (typeof gsap === 'undefined') return;

  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    document.querySelectorAll('.reveal').forEach(el => {
      el.style.opacity   = '1';
      el.style.transform = 'none';
    });
    return;
  }

  /* ── Word-split reveal ── */
  document.querySelectorAll('[data-split="words"]').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);

    el.innerHTML = words
      .map(w =>
        `<span class="word-wrap" style="display:inline-block;overflow:hidden">` +
        `<span class="word-inner" style="display:inline-block">${w}</span>` +
        `</span>`
      )
      .join(' ');

    gsap.from(el.querySelectorAll('.word-inner'), {
      yPercent: 105,
      opacity:   0,
      duration:  0.75,
      stagger:   0.07,
      ease:      'power3.out',
      scrollTrigger: {
        trigger: el,
        start:   'top 88%',
        once:    true,
      },
    });
  });

  /* ── Char-split hero title ── */
  document.querySelectorAll('[data-split="chars"]').forEach(el => {
    const chars = el.textContent.trim().split('');

    el.innerHTML = chars
      .map(c =>
        c === ' '
          ? '<span style="display:inline-block;width:0.3em"> </span>'
          : `<span class="char-wrap" style="display:inline-block;overflow:hidden">` +
            `<span class="char-inner" style="display:inline-block">${c}</span>` +
            `</span>`
      )
      .join('');

    gsap.from(el.querySelectorAll('.char-inner'), {
      yPercent: 110,
      rotateX:   40,
      opacity:    0,
      duration:   1,
      stagger:   0.04,
      ease:      'expo.out',
      delay:     0.15,
    });
  });

  /* ── Generic .reveal scroll-in ── */
  document.querySelectorAll('.reveal').forEach(el => {
    gsap.from(el, {
      y:         36,
      opacity:    0,
      duration:  0.85,
      ease:      'power3.out',
      scrollTrigger: {
        trigger: el,
        start:   'top 90%',
        once:    true,
        onEnter: () => {
          /* Clear will-change after animation to free compositor layers */
          setTimeout(() => { el.style.willChange = 'auto'; }, 900);
        },
      },
    });
  });

  /* ── Stagger stack chips ── */
  document.querySelectorAll('.stack-group').forEach(group => {
    const chips = group.querySelectorAll('.stack-chip');
    gsap.from(chips, {
      scale:    0.82,
      opacity:   0,
      duration:  0.4,
      stagger:  0.035,
      ease:     'back.out(1.5)',
      scrollTrigger: {
        trigger: group,
        start:   'top 92%',
        once:    true,
      },
    });
  });

  /* ── Metric counter animation ── */
  document.querySelectorAll('.metric__val').forEach(el => {
    gsap.from(el, {
      opacity:   0,
      y:        12,
      duration: 0.6,
      ease:     'power2.out',
      scrollTrigger: {
        trigger: el.closest('.metric'),
        start:   'top 90%',
        once:    true,
      },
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
    { threshold: [0.2, 0.5], rootMargin: '-10% 0px -30% 0px' }
  );

  sections.forEach(s => observer.observe(s));
}

/* ── 7. Mobile Menu ─────────────────────────────────────────────────────── */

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

  /* Polyfill for browsers without native <dialog> support */
  if (typeof modal.showModal !== 'function') {
    modal.setAttribute('open', '');
    modal.style.display = 'none';
    openers.forEach(btn => btn.addEventListener('click', () => { modal.style.display = 'flex'; }));
    closers.forEach(btn => btn.addEventListener('click', () => { modal.style.display = 'none'; }));
    return;
  }

  openers.forEach(btn => btn.addEventListener('click', () => modal.showModal()));
  closers.forEach(btn => btn.addEventListener('click', () => modal.close()));

  /* Backdrop click to close */
  modal.addEventListener('click', e => {
    const r = modal.getBoundingClientRect();
    if (
      e.clientX < r.left || e.clientX > r.right ||
      e.clientY < r.top  || e.clientY > r.bottom
    ) {
      modal.close();
    }
  });

  /* Belt-and-suspenders Escape handler */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.open) modal.close();
  });
}

/* ── 9. Header Scroll Shadow ────────────────────────────────────────────── */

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

/* ── 10. Smooth Scroll (Safari fallback) ────────────────────────────────── */

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const id     = anchor.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* ── 11. Boot ───────────────────────────────────────────────────────────── */

function boot() {
  /* FIX F5 — body.is-ready was referenced in CSS but never set by JS */
  document.body.classList.add('is-ready');

  /* DOM builds must happen before GSAP queries those elements */
  buildStackGrid();
  buildProjectGrid();

  /*
   * FIX F7: window.onload guarantees deferred scripts have executed.
   * Script order in HTML (all defer):
   *   1. three.min.js → 2. gsap.min.js → 3. ScrollTrigger.min.js → 4. script.js
   * By DOMContentLoaded all four have parsed; by load event fully evaluated.
   */
  const afterLoad = () => {
    if (typeof THREE !== 'undefined') initCanvas();
    if (typeof gsap  !== 'undefined') initAnimations();
  };

  if (document.readyState === 'complete') {
    afterLoad();
  } else {
    window.addEventListener('load', afterLoad, { once: true });
  }

  initCursorHalo();
  initNavSpy();
  initMobileMenu();
  initPdfModal();
  initHeaderScroll();
  initSmoothScroll();
}

/* Entry point */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}