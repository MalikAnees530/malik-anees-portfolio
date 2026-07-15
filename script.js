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

function buildFlow(project) {
  // Accessible summary of the whole pipeline for screen readers.
  const aria = project.title + ' architecture: ' +
    project.flow.map(s => s.title + ' (' + s.items.join(', ') + ')').join(' → ') + '.';

  const stagesHTML = project.flow.map((stage, i) => {
    const items = stage.items
      .map(it => `<span class="flow__node${stage.terminal ? ' flow__node--out' : ''}">${escapeHTML(it)}</span>`)
      .join('');
    const arrow = i < project.flow.length - 1
      ? '<span class="flow__arrow" aria-hidden="true"></span>'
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

  PROJECTS.forEach(p => {
    const card = document.createElement('div');
    card.className = 'project-card reveal';
    card.setAttribute('role', 'listitem');

    const apkButton = p.apkUrl
      ? `<a class="button button-apk" href="${escapeHTML(p.apkUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Download ${escapeHTML(p.title)} APK">⬇ Download APK</a>`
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
      ${buildFlow(p)}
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

/* ── 3. Three.js Signature Hero — "embedding space assembling itself" ─────── */

function initCanvas() {
  const canvas = document.getElementById('canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); // cap for 4K/mobile
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 30;

  // Fewer nodes on mobile to hold 60 FPS. Line-building is O(n²), so the
  // desktop count is tuned for a strong perf/visual balance.
  const COUNT = window.innerWidth < 600 ? 55 : 90;

  // Loose cluster centres => an embedding manifold, not a uniform box.
  const CLUSTERS = [
    { x: -28, y:  9, z:  0 },
    { x:  -2, y: -9, z: -6 },
    { x:  26, y:  6, z: -3 },
    { x:  11, y: 17, z: -9 },
  ];

  const positions = new Float32Array(COUNT * 3); // live
  const target    = new Float32Array(COUNT * 3); // converged home
  const start     = new Float32Array(COUNT * 3); // scattered origin
  const colors    = new Float32Array(COUNT * 3);
  const phase     = new Float32Array(COUNT);     // ambient drift phase

  const CYAN  = [0.05, 0.86, 1.0];
  const EMBER = [1.0, 0.54, 0.24];

  for (let i = 0; i < COUNT; i++) {
    const c = CLUSTERS[i % CLUSTERS.length];
    target[i * 3]     = c.x + (Math.random() - 0.5) * 20;
    target[i * 3 + 1] = c.y + (Math.random() - 0.5) * 16;
    target[i * 3 + 2] = c.z + (Math.random() - 0.5) * 10;

    // Scattered wide so they visibly converge inward on load.
    start[i * 3]     = (Math.random() - 0.5) * 180;
    start[i * 3 + 1] = (Math.random() - 0.5) * 130;
    start[i * 3 + 2] = (Math.random() - 0.5) * 60;

    positions[i * 3]     = start[i * 3];
    positions[i * 3 + 1] = start[i * 3 + 1];
    positions[i * 3 + 2] = start[i * 3 + 2];

    // Species: ~1 in 8 ember ("growing"), rest cyan ("proven").
    const col = (i % 8 === 0) ? EMBER : CYAN;
    colors[i * 3] = col[0]; colors[i * 3 + 1] = col[1]; colors[i * 3 + 2] = col[2];

    phase[i] = Math.random() * Math.PI * 2;
  }

  const ptGeo = new THREE.BufferGeometry();
  ptGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  ptGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  if (ptGeo.attributes.position.setUsage) ptGeo.attributes.position.setUsage(THREE.DynamicDrawUsage);

  const ptMat = new THREE.PointsMaterial({ size: 0.42, vertexColors: true, transparent: true, opacity: 0.9 });
  const ptMesh = new THREE.Points(ptGeo, ptMat);
  scene.add(ptMesh);

  // Pre-allocate line buffer to avoid GC stutter.
  const MAX_PAIRS    = Math.floor(COUNT * (COUNT - 1) / 2);
  const linePosArray = new Float32Array(MAX_PAIRS * 6);
  const linePosAttr  = new THREE.BufferAttribute(linePosArray, 3);
  if (linePosAttr.setUsage) linePosAttr.setUsage(THREE.DynamicDrawUsage);

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', linePosAttr);

  const lineMat = new THREE.LineBasicMaterial({ color: 0x00c8e0, transparent: true, opacity: 0.0 });
  const lineSegments = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(lineSegments);

  const LINK_DIST = 15;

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

  // Scroll-driven parallax + fade as the hero leaves the viewport.
  let scrollFactor = 0;
  const heroEl = document.getElementById('home');
  function updateScroll() {
    const h = heroEl ? heroEl.offsetHeight : window.innerHeight;
    scrollFactor = Math.min(1, window.scrollY / Math.max(1, h));
  }
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      updateScroll();
    }, 120);
  }, { passive: true });

  // Reduced motion: render one converged, static frame — no timeline, no RAF.
  if (REDUCE_MOTION) {
    positions.set(target);
    ptGeo.attributes.position.needsUpdate = true;
    lineMat.opacity = 0.16;
    buildLines();
    renderer.render(scene, camera);
    return;
  }

  const CONVERGE_MS = 1500;
  let startTime = performance.now();
  let frame = 0;
  let rafId = null;
  let inView = true;
  let tabVisible = true;

  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

  function animate() {
    if (!inView || !tabVisible) return;
    rafId = requestAnimationFrame(animate);

    const now = performance.now();
    const elapsed = now - startTime;
    const p = Math.min(1, elapsed / CONVERGE_MS);
    const e = easeOutCubic(p);
    const t = now * 0.0004;

    const pos = ptGeo.attributes.position.array;
    for (let i = 0; i < COUNT; i++) {
      const ix = i * 3;
      // Ambient drift once converged — a living manifold, gently breathing.
      const drift = e; // scale drift in as convergence completes
      const ox = Math.sin(t + phase[i]) * 1.4 * drift;
      const oy = Math.cos(t * 0.9 + phase[i]) * 1.1 * drift;
      pos[ix]     = start[ix]     + (target[ix]     - start[ix])     * e + ox;
      pos[ix + 1] = start[ix + 1] + (target[ix + 1] - start[ix + 1]) * e + oy;
      pos[ix + 2] = start[ix + 2] + (target[ix + 2] - start[ix + 2]) * e;
    }
    ptGeo.attributes.position.needsUpdate = true;

    // Edges draw in as nodes settle. Kept restrained so text stays legible.
    lineMat.opacity = 0.15 * e * (1 - scrollFactor * 0.7);
    ptMat.opacity   = 0.75 * (1 - scrollFactor * 0.6);

    if (++frame % 5 === 0) buildLines();

    // Mouse parallax + scroll drift.
    scene.rotation.y += (mouseX - scene.rotation.y) * 0.03;
    scene.rotation.x += (-mouseY + scrollFactor * 0.18 - scene.rotation.x) * 0.03;
    camera.position.y = -scrollFactor * 6;

    renderer.render(scene, camera);
  }

  // Pause when the hero scrolls out of view.
  if (heroEl) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView && !rafId && tabVisible) animate();
      if (!inView && rafId) { cancelAnimationFrame(rafId); rafId = null; }
    }, { threshold: 0 });
    observer.observe(heroEl);
  }

  // Pause on tab blur.
  document.addEventListener('visibilitychange', () => {
    tabVisible = document.visibilityState === 'visible';
    if (tabVisible && !rafId && inView) { startTime = performance.now() - CONVERGE_MS; animate(); }
    if (!tabVisible && rafId) { cancelAnimationFrame(rafId); rafId = null; }
  });

  buildLines();
  animate();
}

/* ── 4. Cursor Halo ─────────────────────────────────────────────────────── */

function initCursorHalo() {
  const halo = document.getElementById('cursor-halo');
  if (!halo || window.matchMedia('(pointer: coarse)').matches) {
    if (halo) halo.style.display = 'none';
    return;
  }

  let mx = window.innerWidth  / 2;
  let my = window.innerHeight / 2;
  let cx = mx, cy = my;

  window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });

  (function loop() {
    cx += (mx - cx) * 0.10;
    cy += (my - cy) * 0.10;
    halo.style.transform = `translate(${cx - 200}px, ${cy - 200}px)`;
    requestAnimationFrame(loop);
  })();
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
        `<span class="word-inner" style="display:inline-block">${w}</span></span>`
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

  // Scroll reveals (everything outside the hero).
  document.querySelectorAll('.reveal').forEach(el => {
    if (el.closest('#home')) return; // hero handled above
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

  // Stack chip stagger.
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

  // Metric count-ins.
  document.querySelectorAll('.proof__val').forEach(el => {
    gsap.from(el, {
      opacity:  0,
      y:       12,
      duration: 0.6,
      ease:    'power2.out',
      scrollTrigger: { trigger: el.closest('.proof__item'), start: 'top 92%', once: true },
    });
  });

  // Architecture diagrams "draw" themselves in, left to right (shows flow direction).
  document.querySelectorAll('.flow').forEach(flow => {
    const parts = flow.querySelectorAll('.flow__stage, .flow__arrow');
    gsap.from(parts, {
      opacity:  0,
      x:       -12,
      duration: 0.4,
      stagger:  0.08,
      ease:    'power2.out',
      scrollTrigger: { trigger: flow, start: 'top 85%', once: true },
    });
  });
}

/* ── 5b. Card 3D tilt (desktop pointers only) ───────────────────────────── */

function initCardTilt() {
  // Off for touch and reduced-motion users — a mouse-only flourish.
  if (REDUCE_MOTION || window.matchMedia('(pointer: coarse)').matches) return;

  const MAX = 5; // degrees
  document.querySelectorAll('.project-card, .cert-card').forEach(card => {
    card.classList.add('tilt');
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width  - 0.5;
      const py = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transform =
        `perspective(900px) rotateX(${(-py * MAX).toFixed(2)}deg) rotateY(${(px * MAX).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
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
    if (typeof THREE !== 'undefined') initCanvas();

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
