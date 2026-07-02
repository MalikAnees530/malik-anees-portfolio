const gsapInstance = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const THREE = window.THREE;

if (!gsapInstance || !ScrollTrigger || !THREE) {
  throw new Error('Required animation libraries failed to load.');
}

gsapInstance.registerPlugin(ScrollTrigger);

const projectGrid = document.getElementById('project-grid');
const stackGrid = document.getElementById('stack-grid');
const navPanel = document.getElementById('primary-nav');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelectorAll('.nav-link');
const cursorHalo = document.getElementById('cursor-halo');
const pdfModal = document.getElementById('pdf-modal');
const openPdfButton = document.querySelector('[data-open-pdf]');
const closePdfButton = document.querySelector('[data-close-pdf]');

const stackData = [
  {
    title: 'AI & ML',
    items: ['PyTorch', 'TensorFlow Lite', 'MediaPipe', 'YOLO11', 'DINOv2', 'InsightFace ArcFace', 'BiLSTM', 'CNN', 'OpenCV', 'ONNX']
  },
  {
    title: 'Programming',
    items: ['Python (Expert)', 'Kotlin', 'C++', 'JavaScript']
  },
  {
    title: 'Infrastructure',
    items: ['FastAPI', 'Qdrant Vector DB', 'Firebase Firestore', 'Pandas', 'NumPy', 'Git']
  },
  {
    title: 'Engineering Frameworks',
    items: ['Android SDK', 'CameraX', 'MapLibre', 'OSRM', 'Material Design 3', 'HTML5', 'CSS']
  }
];

const projectData = [
  {
    title: 'Event ReID Engine - AI-Powered Guest Photo Retrieval',
    role: 'Sole Creator & Lead AI Engineer',
    stack: ['FastAPI (ASGI)', 'Qdrant Vector DB', 'YOLO11n-pose', 'InsightFace ArcFace', 'Meta DINOv2 vitb14', 'Python 3.10+'],
    details: [
      '100% offline Person Re-Identification microservice delivering 5-20 ms search latency across tens of thousands of identities.',
      'Dual-Vector Rank Fusion blends 512-D face vectors with 768-D body morphology maps with 2.5x face prioritization.',
      'Sartorial Collapse Prevention uses skeletal torso cropping to preserve identity when attire becomes uniform.'
    ],
    link: 'https://github.com/MalikAnees530/Event-Guest-ReID-Engine'
  },
  {
    title: 'Aegis Drive - Unified Safety & Navigation on the Edge',
    role: 'FYP Team Lead & Core Developer (NUML)',
    stack: ['Kotlin (JDK 17)', 'Android SDK', 'CameraX', 'Google MediaPipe 3D Face Mesh', 'Temporal BiLSTM TFLite', 'MapLibre SDK', 'OSRM'],
    details: [
      'Zero-latency on-device driver monitoring app operating at 30 FPS with no cloud dependency.',
      'A 478-point 3D face mesh feeds a local BiLSTM TFLite model with multi-tiered EAR thresholding, reducing false alarms by 40%.',
      'Includes a DND-bypass siren, atomic Firestore telemetry, and offline routing for low-connectivity journeys.'
    ],
    link: 'https://github.com/MalikAnees530/Aegis-Drive-App'
  },
  {
    title: 'Dental Cavity Detection System',
    role: 'AI Developer',
    stack: ['PyTorch', 'Python', 'Flask', 'Convolutional Neural Networks (CNN)'],
    details: [
      'Advanced deep learning system analyzing dental X-ray images in JPG, PNG, and DICOM formats.',
      'Returns real-time confidence feedback through an optimized tensor preprocessing pipeline for faster clinical review.',
      'Built for clean browser-side presentation of medically relevant image inference results.'
    ],
    link: 'https://github.com/MalikAnees530/Dental-Cavity-Detection-System'
  }
];

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function splitText(element) {
  const mode = element.dataset.split || 'words';
  const text = element.textContent.trim();

  if (!text) {
    return [];
  }

  if (mode === 'chars') {
    element.setAttribute('aria-label', text);
    element.innerHTML = [...text].map((char) => {
      if (char === ' ') {
        return '<span class="split-char split-space">&nbsp;</span>';
      }
      return `<span class="split-char">${escapeHtml(char)}</span>`;
    }).join('');
    return Array.from(element.querySelectorAll('.split-char'));
  }

  element.setAttribute('aria-label', text);
  element.innerHTML = text.split(/\s+/).map((word) => `<span class="split-word"><span>${escapeHtml(word)}</span></span>`).join(' ');
  return Array.from(element.querySelectorAll('.split-word > span'));
}

function buildStackGrid() {
  stackGrid.innerHTML = stackData.map((group) => `
    <article class="stack-card reveal">
      <p class="stack-card__eyebrow">${escapeHtml(group.title)}</p>
      <div class="stack-card__chips">
        ${group.items.map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join('')}
      </div>
    </article>
  `).join('');
}

function buildProjectGrid() {
  projectGrid.innerHTML = projectData.map((project, index) => `
    <article class="project-card reveal">
      <div class="project-card__meta">
        <span>0${index + 1}</span>
        <span>${escapeHtml(project.role)}</span>
      </div>
      <h3>${escapeHtml(project.title)}</h3>
      <div class="project-card__stack">
        ${project.stack.map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join('')}
      </div>
      <ul class="project-card__details">
        ${project.details.map((detail) => `<li>${escapeHtml(detail)}</li>`).join('')}
      </ul>
      <div class="project-card__actions">
        <a class="button button-primary" href="${project.link}" target="_blank" rel="noopener noreferrer">Open repo</a>
      </div>
    </article>
  `).join('');
}

function setupNavigation() {
  const setActive = (hash) => {
    navLinks.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === hash));
  };

  navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActive(link.getAttribute('href'));
      }
      if (navPanel.classList.contains('is-open')) {
        navPanel.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  });

  menuToggle?.addEventListener('click', () => {
    const isOpen = navPanel.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        setActive(`#${entry.target.id}`);
      }
    });
  }, { rootMargin: '-35% 0px -50% 0px', threshold: 0.1 });

  sections.forEach((section) => observer.observe(section));
}

function setupModal() {
  if (!pdfModal) {
    return;
  }

  openPdfButton?.addEventListener('click', () => {
    if (typeof pdfModal.showModal === 'function') {
      pdfModal.showModal();
    }
  });

  closePdfButton?.addEventListener('click', () => {
    pdfModal.close();
  });

  pdfModal.addEventListener('click', (event) => {
    if (event.target === pdfModal) {
      pdfModal.close();
    }
  });
}

function setupSplitAnimations() {
  const splitTargets = document.querySelectorAll('[data-split]');
  splitTargets.forEach((target) => splitText(target));

  gsapInstance.from('.hero-title .split-char', {
    yPercent: 120,
    opacity: 0,
    stagger: 0.03,
    duration: 1,
    ease: 'expo.out',
    delay: 0.25
  });

  gsapInstance.from('.eyebrow .split-word > span, .section-heading h2 .split-word > span', {
    yPercent: 115,
    opacity: 0,
    stagger: 0.05,
    duration: 0.9,
    ease: 'power4.out',
    scrollTrigger: {
      trigger: '.section-heading',
      start: 'top 82%'
    }
  });
}

function setupRevealAnimations() {
  gsapInstance.utils.toArray('.reveal').forEach((element) => {
    gsapInstance.fromTo(element,
      {
        y: 40,
        autoAlpha: 0,
        filter: 'blur(14px)'
      },
      {
        y: 0,
        autoAlpha: 1,
        filter: 'blur(0px)',
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: element,
          start: 'top 82%'
        }
      }
    );
  });

  gsapInstance.from('.project-card', {
    y: 80,
    opacity: 0,
    stagger: 0.12,
    duration: 1.1,
    ease: 'expo.out',
    scrollTrigger: {
      trigger: '#projects',
      start: 'top 70%'
    }
  });
}

function setupCursorHalo() {
  if (!cursorHalo) {
    return;
  }

  window.addEventListener('pointermove', (event) => {
    cursorHalo.style.transform = `translate3d(${event.clientX - 96}px, ${event.clientY - 96}px, 0)`;
  });
}

function setupThreeScene() {
  const canvas = document.getElementById('webgl-canvas');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 12;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const fieldGroup = new THREE.Group();
  scene.add(fieldGroup);

  const columns = 34;
  const rows = 20;
  const spreadX = 16;
  const spreadY = 9.5;
  const pointCount = columns * rows;

  const positions = new Float32Array(pointCount * 3);
  const phases = new Float32Array(pointCount);
  const sizes = new Float32Array(pointCount);
  let offset = 0;

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const x = (column / (columns - 1) - 0.5) * spreadX;
      const y = (row / (rows - 1) - 0.5) * spreadY;
      const z = Math.sin(column * 0.35) * 0.3 + Math.cos(row * 0.42) * 0.25;

      positions[offset] = x;
      positions[offset + 1] = y;
      positions[offset + 2] = z;
      phases[offset / 3] = Math.random() * Math.PI * 2;
      sizes[offset / 3] = 0.6 + Math.random() * 0.7;
      offset += 3;
    }
  }

  const pointGeometry = new THREE.BufferGeometry();
  pointGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pointGeometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  pointGeometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

  const pointMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPointerStrength: { value: 0 }
    },
    vertexShader: `
      attribute float aPhase;
      attribute float aSize;
      uniform float uTime;
      uniform vec2 uPointer;
      uniform float uPointerStrength;
      varying float vGlow;
      void main() {
        vec3 p = position;
        float wave = sin(uTime * 0.8 + aPhase + p.x * 0.35) * 0.16;
        wave += cos(uTime * 0.55 + aPhase + p.y * 0.45) * 0.12;
        float dist = distance(p.xy, uPointer);
        float attract = smoothstep(6.0, 0.0, dist) * uPointerStrength;
        p.z += wave + attract * 1.5;
        p.xy += normalize(p.xy - uPointer + 0.0001) * attract * 0.16;
        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = (2.2 + aSize * 2.1) * (260.0 / -mvPosition.z);
        vGlow = clamp(0.35 + attract * 0.75 + wave * 0.6, 0.1, 1.0);
      }
    `,
    fragmentShader: `
      varying float vGlow;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        float core = smoothstep(0.25, 0.0, dist);
        float falloff = smoothstep(0.5, 0.08, dist);
        vec3 base = mix(vec3(0.0, 0.9, 1.0), vec3(0.76, 0.88, 1.0), vGlow);
        gl_FragColor = vec4(base, core * falloff * vGlow);
      }
    `
  });

  const points = new THREE.Points(pointGeometry, pointMaterial);
  fieldGroup.add(points);

  const linePositions = [];
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const index = row * columns + column;
      const base = index * 3;
      const current = [positions[base], positions[base + 1], positions[base + 2]];

      if (column < columns - 1) {
        const nextBase = (index + 1) * 3;
        linePositions.push(current[0], current[1], current[2], positions[nextBase], positions[nextBase + 1], positions[nextBase + 2]);
      }

      if (row < rows - 1) {
        const downBase = (index + columns) * 3;
        linePositions.push(current[0], current[1], current[2], positions[downBase], positions[downBase + 1], positions[downBase + 2]);
      }
    }
  }

  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  const lineMaterial = new THREE.LineBasicMaterial({ color: 0x3aaef5, transparent: true, opacity: 0.12 });
  const lattice = new THREE.LineSegments(lineGeometry, lineMaterial);
  fieldGroup.add(lattice);

  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, strength: 0 };
  window.addEventListener('pointermove', (event) => {
    pointer.targetX = (event.clientX / window.innerWidth - 0.5) * spreadX;
    pointer.targetY = -(event.clientY / window.innerHeight - 0.5) * spreadY;
    pointer.strength = 1;
  });

  window.addEventListener('pointerleave', () => {
    pointer.targetX = 0;
    pointer.targetY = 0;
    pointer.strength = 0;
  });

  const resize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };

  window.addEventListener('resize', resize, { passive: true });

  const ticker = () => {
    pointer.x += (pointer.targetX - pointer.x) * 0.05;
    pointer.y += (pointer.targetY - pointer.y) * 0.05;
    pointer.strength += (0 - pointer.strength) * 0.04;

    fieldGroup.rotation.x = pointer.y * 0.02;
    fieldGroup.rotation.y = pointer.x * 0.02 + Math.sin(Date.now() * 0.00008) * 0.05;

    pointMaterial.uniforms.uTime.value = performance.now() * 0.001;
    pointMaterial.uniforms.uPointer.value.set(pointer.x, pointer.y);
    pointMaterial.uniforms.uPointerStrength.value = Math.max(pointer.strength, 0.15);

    renderer.render(scene, camera);
  };

  gsapInstance.ticker.add(ticker);
  gsapInstance.ticker.lagSmoothing(0);

  const cleanup = () => {
    gsapInstance.ticker.remove(ticker);
    pointGeometry.dispose();
    lineGeometry.dispose();
    pointMaterial.dispose();
    lineMaterial.dispose();
    renderer.dispose();
  };

  window.addEventListener('beforeunload', cleanup, { once: true });
}

function setupSectionTransforms() {
  gsapInstance.utils.toArray('.section').forEach((section) => {
    gsapInstance.from(section, {
      opacity: 0,
      y: 70,
      filter: 'blur(12px)',
      duration: 1.2,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: section,
        start: 'top 85%'
      }
    });
  });
}

buildStackGrid();
buildProjectGrid();
setupNavigation();
setupModal();
setupCursorHalo();
setupThreeScene();
setupSplitAnimations();
setupRevealAnimations();
setupSectionTransforms();

window.addEventListener('load', () => {
  document.body.classList.add('is-ready');
});