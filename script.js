/**
 * script.js — Malik Anees Ahmed Portfolio
 * Cyber-Obsidian Theme · Production Build
 */

'use strict';

/* ── 0. Initialization & Utility ────────────────────────────────────────── */
document.documentElement.classList.add('js');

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
  { label: 'RAG Pipelines',       cat: 'AI & ML' },
  { label: 'Scikit-learn',        cat: 'AI & ML' },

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
    num:      '01',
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
  },
  {
    num:      '02',
    title:    'Aegis Drive',
    subtitle: 'Driver Drowsiness Detection — Edge AI',
    period:   'FYP — Ongoing',
    role:     'Team Lead & Developer',
    url:      'https://github.com/MalikAnees530/Aegis-Drive-App',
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
  {
    num:      '03',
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
  }
];

/* ── 2. DOM Builders (Optimized with DocumentFragments) ─────────────────── */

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
  grid.setAttribute('aria-busy', 'false');
}

function buildProjectGrid() {
  const grid = document.getElementById('project-grid');
  if (!grid) return;

  const frag = document.createDocumentFragment();

  PROJECTS.forEach(p => {
    const card = document.createElement('article');
    card.className = 'project-card reveal';
    card.setAttribute('role', 'listitem');

    const apkButton = p.apkUrl
      ? `<a class="button button-apk" href="${p.apkUrl}" target="_blank" rel="noopener noreferrer" aria-label="Download ${escapeHTML(p.title)} APK">⬇ Download APK</a>`
      : '';

    card.innerHTML = `
      <header class="project-card__header">
        <span class="project-card__index" aria-hidden="true">${escapeHTML(p.num)}</span>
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
      <ul class="project-card__bullets" aria-label="Key highlights">
        ${p.bullets.map(b => `<li>${escapeHTML(b)}</li>`).join('\n        ')}
      </ul>
      <div class="project-card__tags" aria-label="Technologies used">
        ${p.tags.map(t => `<span class="project-tag">${escapeHTML(t)}</span>`).join('\n        ')}
      </div>
      <div class="project-card__actions">
        <a class="button button-secondary project-card__link" href="${escapeHTML(p.url)}" target="_blank" rel="noopener noreferrer">View on GitHub →</a>
        ${apkButton}
      </div>
    `;

    frag.appendChild(card);
  });

  grid.appendChild(frag);
  grid.setAttribute('aria-busy', 'false');
}

/* ── 3. Three.js Canvas (GPU Saver & Memory Optimized) ──────────────────── */

function initCanvas() {
  const canvas = document.getElementById('canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  // Caps resolution scaling to prevent lag on 4K mobile displays
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 30;

  // Reduce particle count on mobile for 60FPS
  const COUNT      = window.innerWidth < 600 ? 55 : 110;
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
  if (ptGeo.attributes.position.setUsage) ptGeo.attributes.position.setUsage(THREE.DynamicDrawUsage);

  const ptMat = new THREE.PointsMaterial({ color: 0x007ab0, size: 0.32, transparent: true, opacity: 0.8 });
  const ptMesh = new THREE.Points(ptGeo, ptMat);
  scene.add(ptMesh);

  // Pre-allocate memory for lines to prevent Garbage Collection stutter
  const MAX_PAIRS    = Math.floor(COUNT * (COUNT - 1) / 2);
  const linePosArray = new Float32Array(MAX_PAIRS * 6);
  const linePosAttr  = new THREE.BufferAttribute(linePosArray, 3);
  if (linePosAttr.setUsage) linePosAttr.setUsage(THREE.DynamicDrawUsage);

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', linePosAttr);

  const lineMat = new THREE.LineBasicMaterial({ color: 0x0099c8, transparent: true, opacity: 0.18 });
  const lineSegments = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(lineSegments);

  const LINK_DIST = 18;

  function buildLines() {
    const pos = ptGeo.attributes.position.array;
    let idx = 0;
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

  let mouseX = 0, mouseY = 0;
  window.addEventListener('mousemove', e => {
    mouseX = (e.clientX / window.innerWidth  - 0.5) * 0.4;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 0.4;
  }, { passive: true });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    }, 120);
  }, { passive: true });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    buildLines();
    renderer.render(scene, camera);
    return;
  }

  /* ── GPU Saver Variables ── */
  let frame = 0;
  let rafId = null;
  let inView = true;
  let tabVisible = true;

  function animate() {
    if (!inView || !tabVisible) return; // Halt GPU processing instantly
    rafId = requestAnimationFrame(animate);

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

  // Observe the Hero Section to Pause Canvas when scrolling down
  const heroSection = document.getElementById('home');
  if (heroSection) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView && !rafId && tabVisible) animate();
      if (!inView && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }, { threshold: 0 });
    observer.observe(heroSection);
  }

  document.addEventListener('visibilitychange', () => {
    tabVisible = document.visibilityState === 'visible';
    if (tabVisible && !rafId && inView) animate();
    if (!tabVisible && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });

  buildLines();
  animate();
}

/* ── 5. Cursor Halo ─────────────────────────────────────────────────────── */

function initCursorHalo() {
  const halo = document.getElementById('cursor-halo');
  if (!halo || window.matchMedia('(pointer: coarse)').matches) {
    if (halo) halo.style.display = 'none';
    return;
  }

  let mx = window.innerWidth  / 2;
  let my = window.innerHeight / 2;
  let cx = mx, cy = my;

  window.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
  }, { passive: true });

  (function loop() {
    cx += (mx - cx) * 0.10;
    cy += (my - cy) * 0.10;
    halo.style.transform = `translate(${cx - 200}px, ${cy - 200}px)`;
    requestAnimationFrame(loop);
  })();
}

/* ── 6. GSAP Scroll Animations ──────────────────────────────────────────── */

function initAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  document.querySelectorAll('[data-split="words"]').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words
      .map(w =>
        `<span class="word-wrap" style="display:inline-block;overflow:hidden">` +
        `<span class="word-inner" style="display:inline-block">${w}</span></span>`
      )
      .join(' ');

    gsap.from(el.querySelectorAll('.word-inner'), {
      yPercent: 105,
      opacity:   0,
      duration:  0.75,
      stagger:   0.07,
      ease:      'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  document.querySelectorAll('[data-split="chars"]').forEach(el => {
    const chars = el.textContent.trim().split('');
    el.innerHTML = chars
      .map(c =>
        c === ' '
          ? '<span style="display:inline-block;width:0.3em"> </span>'
          : `<span class="char-wrap" style="display:inline-block;overflow:hidden">` +
            `<span class="char-inner" style="display:inline-block">${c}</span></span>`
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

  document.querySelectorAll('.reveal').forEach(el => {
    gsap.from(el, {
      y:        36,
      opacity:   0,
      duration:  0.85,
      ease:     'power3.out',
      scrollTrigger: {
        trigger: el,
        start:   'top 90%',
        once:    true,
        onEnter: () => { setTimeout(() => { el.style.willChange = 'auto'; }, 900); },
      },
    });
  });

  document.querySelectorAll('.stack-group').forEach(group => {
    const chips = group.querySelectorAll('.stack-chip');
    gsap.from(chips, {
      scale:    0.82,
      opacity:   0,
      duration:  0.4,
      stagger:  0.035,
      ease:     'back.out(1.5)',
      scrollTrigger: { trigger: group, start: 'top 92%', once: true },
    });
  });

  document.querySelectorAll('.metric__val').forEach(el => {
    gsap.from(el, {
      opacity:  0,
      y:       12,
      duration: 0.6,
      ease:    'power2.out',
      scrollTrigger: { trigger: el.closest('.metric'), start: 'top 90%', once: true },
    });
  });
}

/* ── 7. Nav Spy ─────────────────────────────────────────────────────────── */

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

/* ── 8. Mobile Menu Toggle ──────────────────────────────────────────────── */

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

/* ── 9. PDF Modal ───────────────────────────────────────────────────────── */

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

/* ── 10. Header Scroll Shadow ────────────────────────────────────────────── */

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

/* ── 11. Boot & Safety Fallbacks ────────────────────────────────────────── */

function boot() {
  document.body.classList.add('is-ready');

  buildStackGrid();
  buildProjectGrid();

  const afterLoad = () => {
    // 3D Canvas initialization
    if (typeof THREE !== 'undefined') {
      initCanvas();
    }

    // GSAP Initialization with Adblock/Network Drop Fallback
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !reduceMotion) {
      initAnimations();
    } else {
      // SAFETY FALLBACK: If GSAP fails to load (e.g., adblocker) or user prefers reduced motion,
      // we must force all hidden elements to be visible so the page isn't blank.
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
  initNavSpy();
  initMobileMenu();
  initPdfModal();
  initHeaderScroll();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}