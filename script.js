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
    // Inline SVG arrow — a single stroked path so it can "draw" itself in
    // (stroke-dashoffset) on scroll. Natural state is fully drawn, so no-JS /
    // reduced-motion users always see it complete.
    const arrow = i < project.flow.length - 1
      ? '<span class="flow__arrow" aria-hidden="true">' +
          '<svg viewBox="0 0 24 12" fill="none">' +
            '<path d="M1 6 H16 M12 2 L16 6 L12 10" stroke="currentColor" ' +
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

/* ── 3. Three.js Signature Hero — interactive 3D face-mesh point cloud ───── */

function initCanvas() {
  const canvas = document.getElementById('canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const isMobile = window.innerWidth < 700;
  const coarse   = window.matchMedia('(pointer: coarse)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2)); // cap
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x080d17, 0.018); // depth-of-field feel

  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.z = 34;

  // Compose with the portrait: nudge the head right-of-centre on desktop.
  const group = new THREE.Group();
  group.position.x = window.innerWidth > 900 ? 9 : 0;
  group.position.y = window.innerWidth > 900 ? 1 : 0;
  scene.add(group);

  // ── Soft round glowing point sprite ──
  function makeSprite() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0.0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.3, 'rgba(255,255,255,0.55)');
    grd.addColorStop(1.0, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }
  const sprite = makeSprite();

  // ── Head-shaped point cloud (Fibonacci sphere → ellipsoid + nose bump) ──
  const COUNT = isMobile ? 520 : 1400;
  const RX = 8, RY = 10, RZ = 8.5;
  const GOLDEN = Math.PI * (3 - Math.sqrt(5));
  const CYAN   = [0.05, 0.86, 1.0];
  const VIOLET = [0.55, 0.48, 1.0];

  const positions = new Float32Array(COUNT * 3);
  const colors    = new Float32Array(COUNT * 3);

  for (let i = 0; i < COUNT; i++) {
    const yN = 1 - (i / (COUNT - 1)) * 2;      // 1 → -1
    const r  = Math.sqrt(Math.max(0, 1 - yN * yN));
    const th = i * GOLDEN;
    let x = Math.cos(th) * r, y = yN, z = Math.sin(th) * r;

    let X = x * RX, Y = y * RY, Z = z * RZ;
    // subtle nose/brow bump on the front hemisphere → reads as a face
    if (Z > 0) {
      const bump = Math.exp(-((X * X) / 10 + ((Y + 1.5) * (Y + 1.5)) / 14)) * 3.2;
      Z += bump;
    }
    positions[i * 3] = X; positions[i * 3 + 1] = Y; positions[i * 3 + 2] = Z;

    const col = (i % 8 === 0) ? VIOLET : CYAN; // ~12% violet accents
    colors[i * 3] = col[0]; colors[i * 3 + 1] = col[1]; colors[i * 3 + 2] = col[2];
  }

  const ptGeo = new THREE.BufferGeometry();
  ptGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  ptGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const ptMat = new THREE.PointsMaterial({
    size: isMobile ? 0.85 : 1.15,
    map: sprite,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
    fog: true,
    opacity: 0,               // fades in during intro
  });
  const points = new THREE.Points(ptGeo, ptMat);
  group.add(points);

  // ── Static mesh edges: connect each point to its 2 nearest neighbours.
  //    Computed ONCE (rigid body rotates as a group → no per-frame rebuild). ──
  const seen = new Set();
  const linePos = [];
  const NEIGHBOURS = 2;
  for (let a = 0; a < COUNT; a++) {
    const ax = positions[a * 3], ay = positions[a * 3 + 1], az = positions[a * 3 + 2];
    const best = [];
    for (let b = 0; b < COUNT; b++) {
      if (b === a) continue;
      const dx = ax - positions[b * 3], dy = ay - positions[b * 3 + 1], dz = az - positions[b * 3 + 2];
      const d = dx * dx + dy * dy + dz * dz;
      if (best.length < NEIGHBOURS) { best.push([d, b]); best.sort((m, n) => m[0] - n[0]); }
      else if (d < best[NEIGHBOURS - 1][0]) { best[NEIGHBOURS - 1] = [d, b]; best.sort((m, n) => m[0] - n[0]); }
    }
    for (const [, b] of best) {
      const key = a < b ? a + '_' + b : b + '_' + a;
      if (seen.has(key)) continue;
      seen.add(key);
      linePos.push(ax, ay, az, positions[b * 3], positions[b * 3 + 1], positions[b * 3 + 2]);
    }
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(linePos), 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x35b8e0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, fog: true,
  });
  group.add(new THREE.LineSegments(lineGeo, lineMat));

  // ── Faint ambient scatter for depth (desktop only) ──
  if (!isMobile) {
    const AN = 70;
    const ap = new Float32Array(AN * 3);
    for (let i = 0; i < AN; i++) {
      ap[i * 3] = (Math.random() - 0.5) * 120;
      ap[i * 3 + 1] = (Math.random() - 0.5) * 80;
      ap[i * 3 + 2] = (Math.random() - 0.5) * 40 - 20;
    }
    const ag = new THREE.BufferGeometry();
    ag.setAttribute('position', new THREE.BufferAttribute(ap, 3));
    const am = new THREE.PointsMaterial({
      size: 0.5, map: sprite, color: 0x2a6f8f, transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5, fog: true,
    });
    scene.add(new THREE.Points(ag, am));
  }

  // ── Interaction state ──
  let parallaxYaw = 0, parallaxPitch = 0;
  let baseYaw = 0.5, yawOffset = 0, dragPitch = 0, dragging = false;

  if (!coarse) {
    window.addEventListener('mousemove', e => {
      parallaxYaw   = (e.clientX / window.innerWidth  - 0.5) * 0.5;
      parallaxPitch = (e.clientY / window.innerHeight - 0.5) * 0.35;
    }, { passive: true });
  }

  const heroEl = document.getElementById('home');
  // Drag-to-rotate on desktop — only when grabbing the graphic side, never the copy.
  if (heroEl && !coarse) {
    heroEl.addEventListener('pointerdown', e => {
      if (e.target.closest('.hero-copy')) return; // leave text/buttons alone
      dragging = true;
      heroEl.setPointerCapture?.(e.pointerId);
    });
    window.addEventListener('pointermove', e => {
      if (!dragging) return;
      yawOffset += e.movementX * 0.006;
      dragPitch = Math.max(-0.7, Math.min(0.7, dragPitch + e.movementY * 0.006));
    }, { passive: true });
    window.addEventListener('pointerup', () => { dragging = false; });
  }

  // ── Scroll parallax + fade as the hero leaves the viewport ──
  let scrollFactor = 0;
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
      group.position.x = window.innerWidth > 900 ? 9 : 0;
      group.position.y = window.innerWidth > 900 ? 1 : 0;
      updateScroll();
    }, 150);
  }, { passive: true });

  // Reduced motion: one static, attractive 3/4 frame — no RAF, no interaction.
  if (REDUCE_MOTION) {
    group.rotation.set(0.1, -0.5, 0);
    ptMat.opacity = 0.92; lineMat.opacity = 0.14;
    renderer.render(scene, camera);
    return;
  }

  let rafId = null, inView = true, tabVisible = true;
  const introStart = performance.now();
  const INTRO_MS = 1000;

  function animate() {
    if (!inView || !tabVisible) return;
    rafId = requestAnimationFrame(animate);

    const intro = Math.min(1, (performance.now() - introStart) / INTRO_MS);
    const ie = 1 - Math.pow(1 - intro, 3); // easeOutCubic

    if (!dragging) baseYaw += 0.0016;
    const fade = 1 - scrollFactor * 0.6;
    const glow = isMobile ? 0.6 : 1;          // lighter glow on phones (legibility + perf)
    ptMat.opacity   = 0.92 * ie * fade * glow;
    lineMat.opacity = 0.14 * ie * fade * glow;

    group.scale.setScalar((0.72 + 0.28 * ie) * (window.innerWidth <= 900 ? 0.85 : 1));
    group.rotation.y = baseYaw + yawOffset + parallaxYaw;
    const targetPitch = (dragging ? dragPitch : parallaxPitch) + scrollFactor * 0.25;
    group.rotation.x += (targetPitch - group.rotation.x) * 0.06;
    camera.position.y = -scrollFactor * 6;

    renderer.render(scene, camera);
  }

  if (heroEl) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView && !rafId && tabVisible) animate();
      if (!inView && rafId) { cancelAnimationFrame(rafId); rafId = null; }
    }, { threshold: 0 });
    observer.observe(heroEl);
  }

  document.addEventListener('visibilitychange', () => {
    tabVisible = document.visibilityState === 'visible';
    if (tabVisible && !rafId && inView) animate();
    if (!tabVisible && rafId) { cancelAnimationFrame(rafId); rafId = null; }
  });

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

  // Scroll reveals (everything outside the hero) — cinematic, staggered,
  // directional. Group siblings inside a section container so a whole grid
  // rises together in sequence rather than each card firing on its own.
  const grouped = new Set();
  const REVEAL_GROUPS = [
    '.about-grid', '.timeline-vert', '.process-grid', '.stack-grid',
    '.project-grid', '.cert-grid', '.contact-grid', '.references-grid',
  ];
  REVEAL_GROUPS.forEach(sel => {
    document.querySelectorAll(sel).forEach(container => {
      const items = Array.from(container.querySelectorAll(':scope > .reveal'));
      if (!items.length) return;
      items.forEach(i => grouped.add(i));
      gsap.from(items, {
        y:        52,
        opacity:   0,
        scale:     0.985,
        duration:  0.8,
        stagger:   0.12,
        ease:     'power3.out',
        scrollTrigger: { trigger: container, start: 'top 84%', once: true },
      });
    });
  });

  // Leftover reveals not inside a grouped container (e.g. process-note,
  // references-block, section headings that carry .reveal).
  document.querySelectorAll('.reveal').forEach(el => {
    if (el.closest('#home') || grouped.has(el)) return; // hero + grouped handled
    gsap.from(el, {
      y:        40,
      opacity:   0,
      duration:  0.85,
      ease:     'power3.out',
      scrollTrigger: {
        trigger: el,
        start:   'top 88%',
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

  // Hero stat counters — count up when the hero settles. Tokenised so every
  // format animates cleanly: "30 FPS", "5–20 ms" (both numbers scale), "−40%"
  // (sign preserved), "100%". Values are already final in the DOM, so the
  // reduced-motion / no-JS paths simply show them static.
  document.querySelectorAll('.proof__val').forEach((el, idx) => {
    const raw   = el.textContent;
    // Split into runs of digits vs everything else; scale each digit-run by t.
    const parts = raw.match(/\d+|\D+/g);
    if (!parts) return;
    const render = t => parts
      .map(p => /^\d+$/.test(p) ? String(Math.round(Number(p) * t)) : p)
      .join('');
    el.textContent = render(0);            // zero-state now (proof is still faded in)
    const state = { t: 0 };
    gsap.to(state, {
      t: 1,
      duration: 1.4,
      delay: 0.65 + idx * 0.08,            // after the hero reveal settles
      ease: 'power2.out',
      onUpdate:   () => { el.textContent = render(state.t); },
      onComplete: () => { el.textContent = raw; },  // exact original string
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
