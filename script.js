/**
 * script.js — Malik Anees Ahmed Portfolio
 * Cyber-Obsidian Theme · Production Build
 */

'use strict';

/* ── 0. Initialization & Utility ────────────────────────────────────────── */
document.documentElement.classList.add('js');

const REDUCE_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Mouse-driven flourishes (spotlight, magnetic buttons) only on real pointers.
const FINE_POINTER  = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ── 0b. Loading screen controller ──────────────────────────────────────── */
// The overlay itself is CSS-animated (smooth even while the main thread is
// busy loading). This only reports real progress — DOM parsed, fonts ready,
// portrait decoded, window load — eased so the counter never jumps, then lifts
// the curtain. A minimum on-screen time lets the logo finish drawing; the
// cap (3.2s) means a slow network never traps anyone behind it.
const Preloader = (() => {
  const el = document.getElementById('preloader');
  let resolveDone;
  const done = new Promise(r => { resolveDone = r; });
  // If this script only got to run after the CSS failsafe (4.5s) has already
  // faded the overlay out — e.g. a stalled CDN — the visitor is reading the
  // page. Don't re-lock scrolling or replay the intro behind an invisible
  // curtain: just clear it.
  const late = performance.now() > 4000;
  let finished = !el || late;
  if (!el || late) {
    if (el) el.remove();
    resolveDone();
    return { done, isDone: () => true };
  }

  const root = document.documentElement;
  root.classList.add('is-loading');

  // Repeat visits in the same tab session get a shorter intro.
  let repeat = false;
  try {
    repeat = sessionStorage.getItem('pl-seen') === '1';
    sessionStorage.setItem('pl-seen', '1');
  } catch (e) { /* storage blocked — treat as first visit */ }

  const MIN = REDUCE_MOTION ? 250 : (repeat ? 700 : 1600);
  const MAX = 3200;
  const start = performance.now();
  const countEl  = document.getElementById('pl-count');
  const barEl    = document.getElementById('pl-bar');
  const statusEl = document.getElementById('pl-status');
  const STATUSES = [
    [0,   'Loading vision models'],
    [35,  'Warming up LLM tools'],
    [70,  'Rendering portfolio'],
    [100, 'Ready'],
  ];

  const marks = { dom: false, fonts: false, img: false, load: false };
  const mark = k => { marks[k] = true; };
  if (document.readyState !== 'loading') mark('dom');
  else document.addEventListener('DOMContentLoaded', () => mark('dom'), { once: true });
  if (document.readyState === 'complete') mark('load');
  else window.addEventListener('load', () => mark('load'), { once: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => mark('fonts'));
  else mark('fonts');
  const img = document.querySelector('.portrait-frame img');
  if (!img || img.complete) mark('img');
  else {
    img.addEventListener('load',  () => mark('img'), { once: true });
    img.addEventListener('error', () => mark('img'), { once: true });
  }

  let shown = 0, lastInt = -1, lastStatus = '';
  const render = pct => {
    const n = Math.round(pct);
    if (n !== lastInt) {
      lastInt = n;
      if (countEl) countEl.textContent = n;
      if (barEl) barEl.style.transform = `scaleX(${(pct / 100).toFixed(3)})`;
      let status = STATUSES[0][1];
      for (const [at, label] of STATUSES) if (n >= at) status = label;
      if (status !== lastStatus && statusEl) { lastStatus = status; statusEl.textContent = status; }
    }
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    render(100);
    setTimeout(() => {
      el.classList.add('is-done');
      root.classList.remove('is-loading');
      // Start the hero intro while the curtain is still lifting — the two
      // motions overlap into one continuous reveal.
      setTimeout(resolveDone, REDUCE_MOTION ? 0 : 280);
      const remove = () => el.remove();
      el.addEventListener('transitionend', e => { if (e.target === el) remove(); });
      setTimeout(remove, 1400);
    }, REDUCE_MOTION ? 0 : 160);
  };

  const tick = now => {
    if (finished) return;
    // rAF timestamps are frame-start times and can precede `start` — clamp.
    const elapsed = Math.max(0, now - start);
    const real = (marks.dom + marks.fonts + marks.img + marks.load) * 25;
    const timeCap = Math.min(1, elapsed / MIN) * 100;
    const target = elapsed >= MAX ? 100 : Math.min(real, timeCap);
    shown += (target - shown) * 0.2;
    if (target - shown < 0.6) shown = target;
    shown = Math.min(100, Math.max(0, shown));
    render(shown);
    if (shown >= 100) finish();
    else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  // Background tabs pause rAF — make sure the overlay still clears.
  setTimeout(finish, MAX + 500);

  return { done, isDone: () => finished };
})();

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
// Kept in step with the current CV (Dec 2026) — do not add skills the CV
// and the public repos cannot back up.
const STACK_CATS = [
  { name: 'AI & Computer Vision' },
  { name: 'LLM Applications' },
  { name: 'Languages' },
  { name: 'Web & Backend' },
  { name: 'Mobile' },
  { name: 'Testing & DevOps' },
  { name: 'Automation & Agents', growing: true },
];

const STACK = [
  { label: 'Deep Learning',            cat: 'AI & Computer Vision' },
  { label: 'Model Fine-Tuning',        cat: 'AI & Computer Vision' },
  { label: 'LSTM / CNN',               cat: 'AI & Computer Vision' },
  { label: 'PyTorch',                  cat: 'AI & Computer Vision' },
  { label: 'TensorFlow Lite',          cat: 'AI & Computer Vision' },
  { label: 'OpenCV',                   cat: 'AI & Computer Vision' },
  { label: 'MediaPipe',                cat: 'AI & Computer Vision' },
  { label: 'YOLO11 / YOLOv4-tiny',     cat: 'AI & Computer Vision' },
  { label: 'InsightFace ArcFace',      cat: 'AI & Computer Vision' },
  { label: 'DINOv2',                   cat: 'AI & Computer Vision' },
  { label: 'Person Re-ID',             cat: 'AI & Computer Vision' },

  { label: 'LLM Tool Calling',         cat: 'LLM Applications' },
  { label: 'OpenAI API',               cat: 'LLM Applications' },
  { label: 'OpenRouter',               cat: 'LLM Applications' },
  { label: 'Groq · Llama 3.3',         cat: 'LLM Applications' },
  { label: 'Prompt Engineering',       cat: 'LLM Applications' },
  { label: 'Vector Search · Qdrant',   cat: 'LLM Applications' },

  { label: 'Python',                   cat: 'Languages' },
  { label: 'Kotlin',                   cat: 'Languages' },
  { label: 'TypeScript',               cat: 'Languages' },
  { label: 'JavaScript',               cat: 'Languages' },
  { label: 'SQL',                      cat: 'Languages' },

  { label: 'FastAPI',                  cat: 'Web & Backend' },
  { label: 'Flask',                    cat: 'Web & Backend' },
  { label: 'Next.js',                  cat: 'Web & Backend' },
  { label: 'React',                    cat: 'Web & Backend' },
  { label: 'REST APIs',                cat: 'Web & Backend' },
  { label: 'PostgreSQL',               cat: 'Web & Backend' },
  { label: 'SQLite',                   cat: 'Web & Backend' },
  { label: 'Drizzle ORM',              cat: 'Web & Backend' },
  { label: 'SQLAlchemy',               cat: 'Web & Backend' },
  { label: 'Firebase Firestore',       cat: 'Web & Backend' },

  { label: 'Android SDK',              cat: 'Mobile' },
  { label: 'Jetpack Compose',          cat: 'Mobile' },
  { label: 'CameraX',                  cat: 'Mobile' },
  { label: 'Hilt',                     cat: 'Mobile' },
  { label: 'Room',                     cat: 'Mobile' },
  { label: 'Retrofit / OkHttp',        cat: 'Mobile' },
  { label: 'MVVM',                     cat: 'Mobile' },
  { label: 'MapLibre · OSRM',          cat: 'Mobile' },

  { label: 'Test-Driven Development',  cat: 'Testing & DevOps' },
  { label: 'Vitest',                   cat: 'Testing & DevOps' },
  { label: 'Playwright',               cat: 'Testing & DevOps' },
  { label: 'JUnit',                    cat: 'Testing & DevOps' },
  { label: 'Docker',                   cat: 'Testing & DevOps' },
  { label: 'GitHub Actions',           cat: 'Testing & DevOps' },
  { label: 'Git',                      cat: 'Testing & DevOps' },

  // Emerging — presented honestly, never overclaimed.
  { label: 'n8n',                      cat: 'Automation & Agents', learning: true },
  { label: 'RAG Pipelines',            cat: 'Automation & Agents', learning: true },
];

// Every claim below is taken from the current CV and the repositories behind it.
// Work projects (Trickle Up) have private repos, so they carry no GitHub link.
const PROJECTS = [
  {
    domain:   'Computer Vision',
    title:    'Flow Desk',
    subtitle: 'AI Staff Presence & Attendance Platform',
    period:   'Jun 2026 – Dec 2026',
    role:     'AI Engineer',
    url:      null,
    apkUrl:   null,
    type:     'Trickle Up (UK)',
    bullets: [
      'Extended an open-source OpenCV prototype into a multi-company, multi-camera platform that fuses YOLOv4-tiny desk-zone detection with keyboard and mouse activity to show live staff status.',
      'Isolated each RTSP camera in its own worker process (0.62 CPU cores per 720p stream, no GPU) and cut false status changes from about 12 to 0.62 per minute — roughly 95% fewer.',
      'Built an LLM assistant that answers through tool calling over six organisation-scoped database queries, plus attendance reports exported to CSV, Excel and PDF.',
      'Shipped with 1,603 automated tests, Docker and GitHub Actions CI.',
    ],
    tags: ['Python', 'Flask', 'OpenCV', 'YOLOv4-tiny', 'SQLAlchemy', 'OpenAI API', 'Docker'],
    flow: [
      { title: 'Cameras', items: ['RTSP · 720p'] },
      { title: 'Detect',  items: ['YOLOv4-tiny · 1 worker / camera'] },
      { title: 'Fuse',    items: ['Desk zones', 'Keyboard + mouse'], parallel: true },
      { title: 'Output',  items: ['Live presence', 'LLM assistant', 'Reports'], parallel: true, terminal: true },
    ],
  },
  {
    domain:   'Full-Stack Web',
    title:    'Client Health-Check Portal',
    subtitle: 'Client Analytics Admin Portal',
    period:   'Jun 2026 – Dec 2026',
    role:     'Main developer · 821 of 840 commits',
    url:      'https://github.com/MalikAnees530/Admin-Client-Health-check-',
    apkUrl:   null,
    type:     'Trickle Up (UK)',
    bullets: [
      'Released v1.0 of an admin analytics portal that rates every client On Track, At Risk or Off Track against its baseline and projections.',
      'Gated releases on 2,000+ Vitest unit and integration tests and 62 Playwright end-to-end tests with axe accessibility scans, at 91% coverage.',
      'Added Argon2id password hashing and rate-limited login.',
    ],
    tags: ['Next.js', 'TypeScript', 'PostgreSQL', 'Drizzle ORM', 'Vitest', 'Playwright'],
    flow: [
      { title: 'Data',   items: ['PostgreSQL · Drizzle'] },
      { title: 'Score',  items: ['Baseline vs projections'] },
      { title: 'Status', items: ['On Track', 'At Risk', 'Off Track'], parallel: true, terminal: true },
    ],
  },
  {
    domain:   'Mobile',
    title:    'Trickle Hub Android',
    subtitle: 'Android Workforce App',
    period:   'Jun 2026 – Dec 2026',
    role:     'Built & piloted v1.0',
    url:      null,
    apkUrl:   null,
    type:     'Trickle Up (UK)',
    bullets: [
      'Built a 24-screen workforce app in Kotlin and Jetpack Compose (MVVM, Hilt) covering attendance, time off, documents, e-signing and the staff directory.',
      'Connected it to 71 REST endpoints with Keystore-encrypted tokens and a Room offline cache.',
      'Backed it with 1,600+ tests and piloted v1.0.',
    ],
    tags: ['Kotlin', 'Jetpack Compose', 'Hilt', 'Room', 'Retrofit', 'MVVM'],
    flow: [
      { title: 'UI',     items: ['Compose · 24 screens'] },
      { title: 'Logic',  items: ['MVVM · Hilt'] },
      { title: 'Data',   items: ['Retrofit · 71 endpoints', 'Room offline cache'], parallel: true },
      { title: 'Secure', items: ['Keystore tokens'], terminal: true },
    ],
  },
  {
    domain:   'Edge AI',
    title:    'Aegis Drive',
    subtitle: 'Driver Drowsiness Detection — Edge AI',
    period:   'Sep 2026 – Present',
    role:     'Team Lead · 3-student team',
    url:      null,   // repo link intentionally not shown on this card — APK only
    apkUrl:   'https://drive.google.com/file/d/1yycz499Cm_il1n5D1CWhDotc1qRkXSzc/view?usp=sharing',
    type:     'NUML Final Year Project',
    bullets: [
      'Leading a three-student team building an Android app that detects driver drowsiness in real time from eye closure, yawning and head position.',
      'Trained and fine-tuned two TensorFlow Lite models: an LSTM that classifies 30-frame eye and mouth aspect-ratio sequences as normal, drowsy or yawning, and a CNN that detects closed eyes.',
      'Safety-score alarm with hysteresis, once-per-drive emergency SMS alerts to family, atomic Firestore trip logging and a hands-free Llama 3.3 70B voice assistant (Groq API).',
      'Map-based navigation with MapLibre and OSRM.',
    ],
    tags: ['Kotlin', 'TensorFlow Lite', 'MediaPipe', 'CameraX', 'LSTM', 'CNN', 'Firebase', 'Groq'],
    flow: [
      { title: 'Capture',  items: ['CameraX frames'] },
      { title: 'Landmark', items: ['MediaPipe Face Landmarker'] },
      { title: 'Infer',    items: ['LSTM · 30 frames', 'Eye-state CNN'], parallel: true },
      { title: 'Act',      items: ['Alarm', 'SMS to family', 'Trip log'], parallel: true, terminal: true },
    ],
  },
  {
    domain:   'Vector Search',
    title:    'Event ReID Engine',
    subtitle: 'AI Guest Photo Retrieval',
    period:   'Jan 2026 – May 2026',
    role:     'Sole creator',
    url:      'https://github.com/MalikAnees530/Event-Guest-ReID-Engine',
    apkUrl:   null,
    type:     'Independent Project',
    bullets: [
      'Built a local, privacy-first person re-identification (ReID) API that finds every event photo of a guest from one selfie.',
      'Combines YOLO11-pose, InsightFace ArcFace (512-D) face embeddings and DINOv2 ViT-B/14 (768-D) body embeddings, searched in Qdrant.',
      'Fuses face and body rankings with weighted Reciprocal Rank Fusion (2.5× face weight on close-ups), with a body-only fallback when no face is detected.',
      'Pose-guided torso crops reduce clothing bias in body matching.',
    ],
    tags: ['Python', 'FastAPI', 'Qdrant', 'PyTorch', 'YOLO11', 'InsightFace', 'DINOv2'],
    flow: [
      { title: 'Query',      items: ['Selfie'] },
      { title: 'Embeddings', items: ['ArcFace · 512-D', 'DINOv2 · 768-D'], parallel: true },
      { title: 'Fusion',     items: ['Weighted RRF · 2.5× face'] },
      { title: 'Search',     items: ['Qdrant'] },
      { title: 'Result',     items: ['Every photo of the guest'], terminal: true },
    ],
  },
  {
    domain:   'Medical CV',
    title:    'Dental Cavity Detection System',
    subtitle: 'AI-Assisted Dental X-Ray Analysis',
    period:   '2025',
    role:     'AI Developer',
    url:      'https://github.com/MalikAnees530/Dental-Cavity-Detection-System',
    apkUrl:   null,
    type:     'Independent Project',
    bullets: [
      'Custom-trained CNN that flags cavities in dental X-ray images and returns a confidence score with each result.',
      'Accepts JPG, PNG and DICOM files; images are resized and converted to tensors before inference.',
      'Flask and PyTorch backend behind a web interface with drag-and-drop upload.',
    ],
    tags: ['Python', 'Flask', 'PyTorch', 'CNN'],
    flow: [
      { title: 'Upload',     items: ['JPG · PNG · DICOM'] },
      { title: 'Preprocess', items: ['Resize + tensor'] },
      { title: 'Model',      items: ['PyTorch CNN'] },
      { title: 'Result',     items: ['Confidence score'], terminal: true },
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
      // The page height just changed: re-measure every ScrollTrigger so
      // reveals further down don't wait for their old (stale) positions.
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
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
    // Each arrow travels WITH the stage it points to (inside one .flow__step),
    // so when the diagram wraps, a new row starts with an arrow leading into
    // its stage and no row ends on an arrow pointing at nothing.
    const arrow = i > 0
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
    return `<div class="flow__step">${arrow}<div class="flow__stage">
        <span class="flow__label">${escapeHTML(stage.title)}</span>
        <div class="flow__nodes${stage.parallel ? ' flow__nodes--parallel' : ''}">${items}</div>
      </div></div>`;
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
      <div class="project-card__tags" role="group" aria-label="Technologies used">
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

/* ── 2b. Tech ribbon — built from STACK so it only ever lists CV-backed skills ── */

function buildMarquee() {
  const track = document.getElementById('marquee-track');
  if (!track) return;
  // Headline skills only (a shorter track = a smaller moving layer). Filtered
  // against STACK so the ribbon can never show a skill the CV doesn't back.
  const HIGHLIGHTS = [
    'PyTorch', 'TensorFlow Lite', 'OpenCV', 'MediaPipe', 'YOLO11 / YOLOv4-tiny',
    'InsightFace ArcFace', 'DINOv2', 'LLM Tool Calling', 'OpenAI API', 'Groq · Llama 3.3',
    'Vector Search · Qdrant', 'Python', 'Kotlin', 'TypeScript', 'FastAPI', 'Flask',
    'Next.js', 'PostgreSQL', 'Jetpack Compose', 'CameraX', 'Docker', 'Playwright',
    'GitHub Actions',
  ];
  const known = new Set(STACK.filter(item => !item.learning).map(item => item.label));
  const labels = HIGHLIGHTS.filter(label => known.has(label));
  const makeGroup = () => {
    const g = document.createElement('div');
    g.className = 'marquee__group';
    labels.forEach(label => {
      const span = document.createElement('span');
      span.className = 'marquee__item';
      span.textContent = label;
      g.appendChild(span);
    });
    return g;
  };
  // Two identical groups: translating the track by -50% loops seamlessly.
  track.append(makeGroup(), makeGroup());
  // Constant ~48px/s whatever the list length (linear: constant motion).
  const half = track.scrollWidth / 2;
  if (half > 0) track.style.animationDuration = `${Math.round(half / 48)}s`;

  // Only animate while on screen — costs nothing while you scroll elsewhere.
  const marquee = track.parentElement;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      marquee.classList.toggle('is-offscreen', !entry.isIntersecting);
    }).observe(marquee);
  }
}

/* ── 2c. Hero extras — rotating role line + portrait frame light ─────────── */

function initHeroExtras() {
  const frame   = document.querySelector('.portrait-frame');
  const word    = document.getElementById('hero-rotator-word');
  const hero    = document.getElementById('home');
  const WORDS = [
    'computer vision systems',
    'LLM applications',
    'on-device AI models',
    'full-stack products',
    'Android apps',
  ];

  // Pause the decorative loops whenever the hero is off-screen.
  let heroVisible = true;
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
      hero.classList.toggle('is-offscreen', !heroVisible);
    }).observe(hero);
  }

  Preloader.done.then(() => {
    // Light the frame once the iris-open intro has settled.
    if (frame && !REDUCE_MOTION) setTimeout(() => frame.classList.add('is-lit'), 1300);
    if (!word) return;

    let i = 0;
    const EASE_IN_OUT = 'cubic-bezier(0.77, 0, 0.175, 1)';
    const EASE_OUT    = 'cubic-bezier(0.23, 1, 0.32, 1)';
    const swap = async () => {
      if (heroVisible && !document.hidden) {
        i = (i + 1) % WORDS.length;
        if (REDUCE_MOTION || typeof word.animate !== 'function') {
          word.textContent = WORDS[i];
        } else {
          // Transform + opacity only, so both halves run on the compositor
          // (a blur filter here forced main-thread paints on every swap).
          const out = word.animate(
            [{ transform: 'translateY(0)', opacity: 1 },
             { transform: 'translateY(-70%)', opacity: 0 }],
            { duration: 260, easing: EASE_IN_OUT, fill: 'forwards' });
          try { await out.finished; } catch (e) { /* cancelled */ }
          word.textContent = WORDS[i];
          // The entry ends on the element's natural state, so it needs no fill;
          // cancelling the held exit in the same task avoids any flash and
          // leaves no finished animation pinning a compositor layer.
          word.animate(
            [{ transform: 'translateY(70%)', opacity: 0 },
             { transform: 'translateY(0)', opacity: 1 }],
            { duration: 480, easing: EASE_OUT });
          out.cancel();
        }
      }
      setTimeout(swap, REDUCE_MOTION ? 3600 : 2600);
    };
    setTimeout(swap, 2800);
  });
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

  // If a slow network forced the loading screen up before GSAP arrived, the
  // hero is already on screen — don't hide it again just to replay an intro.
  const heroIntro = !Preloader.isDone();
  const heroTl = gsap.timeline({ paused: true });

  // Word split (headings / eyebrows).
  document.querySelectorAll('[data-split="words"]').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words
      .map(w =>
        // padding/negative margin give descenders (p, g, y) room inside the
        // clip box without changing line spacing (h2 line-height is 0.98).
        `<span class="word-wrap" style="display:inline-block;overflow:hidden;padding-bottom:.2em;margin-bottom:-.2em">` +
        `<span class="word-inner" style="display:inline-block">${escapeHTML(w)}</span></span>`
      )
      .join(' ');

    const inner = el.querySelectorAll('.word-inner');
    if (el.closest('#home')) {
      if (heroIntro) {
        heroTl.from(inner, {
          yPercent: 105, opacity: 0, duration: 0.6, stagger: 0.035, ease: 'power3.out',
        }, 0);
      }
      return;
    }
    gsap.from(inner, {
      yPercent: 105,
      opacity:   0,
      duration:  0.55,
      stagger:   0.035,
      ease:      'power3.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    });
  });

  // Char split (hero title). Words are kept unbreakable so wrapping matches
  // the plain text — prevents CLS.
  document.querySelectorAll('[data-split="chars"]').forEach(el => {
    const label = el.textContent.trim().replace(/\s+/g, ' ');
    const words = label.split(' ');
    el.innerHTML = words
      .map(word => {
        const inner = word.split('')
          .map(c =>
            `<span class="char-wrap" style="display:inline-block;overflow:hidden">` +
            `<span class="char-inner" style="display:inline-block">${escapeHTML(c)}</span></span>`
          )
          .join('');
        return `<span class="char-word" aria-hidden="true" style="display:inline-block;white-space:nowrap">${inner}</span>`;
      })
      .join(' ');
    // One span per letter makes some screen readers spell the name out;
    // expose the plain text once and hide the visual letters.
    el.setAttribute('aria-label', label);

    if (heroIntro) {
      heroTl.from(el.querySelectorAll('.char-inner'), {
        yPercent: 110, rotateX: 40, opacity: 0,
        duration: 0.9, stagger: 0.03, ease: 'expo.out',
      }, 0.08);
    }
  });

  if (heroIntro) {
    // Copy, rotating line and actions rise in after the name starts resolving.
    const heroReveals = Array.from(document.querySelectorAll('#home .hero-copy .reveal'));
    if (heroReveals.length) {
      heroTl.fromTo(heroReveals,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.75, stagger: 0.08, ease: 'power3.out', immediateRender: true },
        0.35);
    }
    // Portrait opens from a rounded clip, like a camera iris.
    const portrait = document.querySelector('#home .hero-portrait');
    const frame = portrait && portrait.querySelector('.portrait-frame');
    if (portrait && frame) {
      heroTl.fromTo(portrait, { opacity: 0 }, { opacity: 1, duration: 0.5, immediateRender: true }, 0.2);
      heroTl.fromTo(frame,
        { clipPath: 'inset(14% 14% 14% 14% round 28px)', scale: 1.06 },
        { clipPath: 'inset(0% 0% 0% 0% round 28px)', scale: 1,
          duration: 1.2, ease: 'expo.out', immediateRender: true,
          onComplete: () => gsap.set(frame, { clearProps: 'clipPath,transform' }) },
        0.2);
    }
    Preloader.done.then(() => heroTl.play());
  } else {
    document.querySelectorAll('#home .reveal').forEach(el => {
      el.style.opacity = '1'; el.style.transform = 'none';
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
  // Cards and chips carry CSS `transition: transform` for hover. While GSAP
  // drives transform/opacity every frame, that transition would restart on
  // each write and smear the motion — so it's switched off for the tween and
  // handed back (clearProps) once the element has landed.
  // Slow load (window.load after the 3.2s preloader cap): the page is already
  // visible, so leave anything currently on screen alone instead of blanking
  // it and fading it back in. Only content below the fold gets the reveal.
  const lateStart = Preloader.isDone();
  const revealFromTo = (targets, fromVars, toVars) => {
    if (lateStart) {
      targets = gsap.utils.toArray(targets)
        .filter(t => t.getBoundingClientRect().top >= window.innerHeight);
      if (!targets.length) return null;
    }
    gsap.set(targets, { transition: 'none' });
    return gsap.fromTo(targets, fromVars, {
      ...toVars,
      immediateRender: true,
      onComplete: () => gsap.set(targets, { clearProps: 'transform,opacity,transition' }),
    });
  };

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

  // Leftover reveals not inside a grouped container (e.g. references-block,
  // section headings that carry .reveal).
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

  // Inner cascades: once a card has started rising, its contents follow in
  // sequence (bullets, competencies, contact rows, process tags), so every
  // section reads as one choreographed entrance rather than a single block.
  // Same trigger as the card, slight delay; one-shot, transform + opacity only.
  const cascade = (cardSel, itemSel, fromVars, start = 'top 84%') => {
    document.querySelectorAll(cardSel).forEach(card => {
      const items = card.querySelectorAll(itemSel);
      if (!items.length) return;
      revealFromTo(items, { opacity: 0, ...fromVars }, {
        x: 0, y: 0, opacity: 1,
        duration: 0.6,
        stagger:  0.07,
        delay:    0.25,
        ease:     'power3.out',
        scrollTrigger: { trigger: card, start, once: true },
      });
    });
  };
  cascade('.tl-entry',      '.tl-bullets li, .exp-card__tag', { x: -14 });
  cascade('.info-card',     '.competency-list li',           { x: -14 });
  cascade('.contact-card',  '.contact-row',                  { y: 12 });
  // Chips carry a CSS transform transition, so they fade only (no transform tween).
  cascade('.process-step',  '.process-step__tags .stack-chip', {});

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

/* ── 5c. Cursor spotlight on cards (mouse only) ────────────────────────── */

function initSpotlight() {
  if (!FINE_POINTER) return;
  const SEL = '.info-card, .stack-group, .project-card, .cert-card, .contact-card, ' +
              '.exp-card, .tl-body, .process-step, .ref-card';
  let raf = null, last = null;
  document.addEventListener('pointermove', e => {
    last = e;
    if (raf !== null) return;
    raf = requestAnimationFrame(() => {
      raf = null;
      const card = last.target instanceof Element ? last.target.closest(SEL) : null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${Math.round(last.clientX - r.left)}px`);
      card.style.setProperty('--my', `${Math.round(last.clientY - r.top)}px`);
    });
  }, { passive: true });
}

/* ── 5d. Magnetic buttons (mouse only, motion allowed) ──────────────────── */

function initMagnetic() {
  if (!FINE_POINTER || REDUCE_MOTION) return;
  document.querySelectorAll('.hero-actions .button').forEach(btn => {
    let rect = null, raf = null, lx = 0, ly = 0;
    // Measure once on entry, before any pull is applied, so the button's own
    // offset never feeds back into the calculation.
    btn.addEventListener('pointerenter', () => { btn.style.translate = ''; rect = btn.getBoundingClientRect(); });
    btn.addEventListener('pointermove', e => {
      lx = e.clientX; ly = e.clientY;
      if (raf !== null || !rect) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        const dx = lx - (rect.left + rect.width / 2);
        const dy = ly - (rect.top + rect.height / 2);
        btn.style.translate = `${(dx * 0.2).toFixed(1)}px ${(dy * 0.32).toFixed(1)}px`;
      });
    });
    btn.addEventListener('pointerleave', () => {
      if (raf !== null) { cancelAnimationFrame(raf); raf = null; }
      rect = null;
      btn.style.translate = '';
    });
  });
}

/* ── 5e. Timeline rails draw in as each entry arrives ───────────────────── */

function initTimelineRails() {
  // Timeline rails + section-label accent lines: CSS draws them when .is-in lands.
  const entries = document.querySelectorAll('.tl-entry, .section-heading');
  if (!entries.length) return;
  if (!('IntersectionObserver' in window)) {
    entries.forEach(e => e.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(list => {
    list.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  entries.forEach(e => io.observe(e));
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
    // html carries overflow-x:hidden, so body overflow no longer controls the
    // viewport — lock scrolling on the root element instead.
    document.documentElement.classList.toggle('nav-open', open);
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

  // The scroll-progress bar is pure CSS (scroll timeline), so this handler
  // only flips one class, and only when the state actually changes.
  let ticking = false;
  let scrolled = null;
  const update = () => {
    const next = window.scrollY > 24;
    if (next !== scrolled) header.classList.toggle('is-scrolled', (scrolled = next));
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }, { passive: true });
  update();
}

/* ── 10. Boot & Safety Fallbacks ────────────────────────────────────────── */

function boot() {
  document.body.classList.add('is-ready');
  // script.js is running: CSS may now hide things it knows JS will reveal.
  document.documentElement.classList.add('motion-ready');

  buildStackGrid();
  buildProjectGrid();
  buildMarquee();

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
  initHeroExtras();
  initSpotlight();
  initMagnetic();
  initTimelineRails();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
