// scripts/perf.mjs — throttled runtime-performance harness.
//
// For each throttle profile (CPU + network via CDP) it:
//   - loads the site, measures load-time main-thread cost (page.metrics),
//   - runs a scripted full-page scroll while recording per-frame intervals
//     (real rendered FPS) and PerformanceObserver longtasks,
//   - saves a Chrome trace for the scroll window.
// Output -> qa-report/<outDir>/ (default "baseline").
//
// Run:  node scripts/perf.mjs [outDir]

import http from 'node:http';
import { createReadStream, accessSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import zlib from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer-core');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'qa-report', process.argv[2] || 'baseline');
const PORT = 8126;

const CHROME =
  process.env.CHROME_PATH ||
  [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ].find((p) => { try { accessSync(p); return true; } catch { return false; } });

// Network profiles approximate Chrome DevTools presets (throughput in bytes/s).
const MBPS = (m) => (m * 1000 * 1000) / 8;
const PROFILES = [
  { name: 'Slow 4G + 4x CPU', cpu: 4, down: MBPS(1.6),  up: MBPS(0.75), rtt: 150 },
  { name: 'Fast 3G + 6x CPU', cpu: 6, down: MBPS(1.44), up: MBPS(0.675), rtt: 300 },
];

const MIME = { '.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.avif':'image/avif','.woff2':'font/woff2','.pdf':'application/pdf' };

function startServer() {
  // gzip text assets to mirror production (Vercel brotli) — see lighthouse.mjs
  const COMPRESS = new Set(['.html', '.css', '.js', '.json', '.svg']);
  return new Promise((resolve) => {
    const s = http.createServer((req, res) => {
      let u = decodeURIComponent(req.url.split('?')[0]);
      if (u === '/') u = '/index.html';
      const fp = path.join(ROOT, u);
      const ext = path.extname(fp).toLowerCase();
      res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
      const stream = createReadStream(fp).on('error', () => res.writeHead(404).end());
      if (COMPRESS.has(ext) && /gzip/.test(req.headers['accept-encoding'] || '')) {
        res.setHeader('Content-Encoding', 'gzip');
        stream.pipe(zlib.createGzip({ level: 9 })).pipe(res);
      } else {
        stream.pipe(res);
      }
    });
    s.listen(PORT, () => resolve(s));
  });
}

// Injected before any page script: capture longtasks + per-frame intervals.
const INSTRUMENT = `
  window.__lt = [];
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__lt.push(Math.round(e.duration));
    }).observe({ entryTypes: ['longtask'] });
  } catch (e) {}
  window.__startFrames = () => {
    window.__frames = [];
    let last = performance.now();
    const loop = (t) => { window.__frames.push(t - last); last = t; window.__raf = requestAnimationFrame(loop); };
    window.__raf = requestAnimationFrame(loop);
  };
  window.__stopFrames = () => { cancelAnimationFrame(window.__raf); };
`;

async function run() {
  if (!CHROME) throw new Error('No Chrome/Edge binary found. Set CHROME_PATH.');
  await mkdir(OUT, { recursive: true });
  const server = await startServer();
  const base = `http://localhost:${PORT}/`;
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  const report = { base, profiles: [] };

  for (const prof of PROFILES) {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.evaluateOnNewDocument(INSTRUMENT);

    const client = await page.target().createCDPSession();
    await client.send('Network.enable');
    await client.send('Network.emulateNetworkConditions', {
      offline: false, downloadThroughput: prof.down, uploadThroughput: prof.up, latency: prof.rtt,
    });
    await client.send('Emulation.setCPUThrottlingRate', { rate: prof.cpu });

    const t0 = Date.now();
    await page.goto(base, { waitUntil: 'load', timeout: 120000 });
    const loadMs = Date.now() - t0;
    // wait for the loading screen to lift, then let the hero intro settle
    await page.waitForFunction(() => !document.getElementById('preloader'), { timeout: 30000 });
    await new Promise((r) => setTimeout(r, 1500));

    const loadMetrics = await page.metrics();

    // Scripted scroll — measured WITHOUT tracing: Chrome trace collection has
    // real per-event overhead under CPU throttle and was inflating jank counts
    // (measured: 6x profile 53fps/26 jank traced vs 59.5fps/2 jank untraced).
    const doScroll = () => page.evaluate(async () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const steps = 60;
      for (let i = 0; i <= steps; i++) {
        window.scrollTo(0, (max * i) / steps);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }
      // and back up
      for (let i = steps; i >= 0; i--) {
        window.scrollTo(0, (max * i) / steps);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }
    });

    await page.evaluate(() => window.__startFrames());
    await doScroll();
    await page.evaluate(() => window.__stopFrames());

    // Second traced pass (reveals already fired — steady-state) purely to
    // produce a trace artifact for offline inspection.
    const traceFile = path.join(OUT, `trace-${prof.cpu}x.json`);
    await page.tracing.start({ path: traceFile, categories: ['devtools.timeline', 'blink.user_timing'] });
    await doScroll();
    await page.tracing.stop();

    const scrollMetrics = await page.metrics();
    const frameData = await page.evaluate(() => {
      const f = (window.__frames || []).slice(5); // drop warmup frames
      if (!f.length) return null;
      const sum = f.reduce((a, b) => a + b, 0);
      const avg = sum / f.length;
      const budget = 1000 / 60;
      return {
        frames: f.length,
        avgFrameMs: +avg.toFixed(2),
        fps: +(1000 / avg).toFixed(1),
        maxFrameMs: +Math.max(...f).toFixed(1),
        jankFrames: f.filter((d) => d > budget * 1.5).length, // >25ms
        longFrames: f.filter((d) => d > 50).length,           // dropped >3 frames
        longtasks: window.__lt || [],
      };
    });

    // metric deltas attributable to the scroll interaction
    const scriptScrollMs = Math.round((scrollMetrics.ScriptDuration - loadMetrics.ScriptDuration) * 1000);
    const layoutScrollMs = Math.round((scrollMetrics.LayoutDuration - loadMetrics.LayoutDuration) * 1000);
    const recalcScrollMs = Math.round((scrollMetrics.RecalcStyleDuration - loadMetrics.RecalcStyleDuration) * 1000);

    const entry = {
      profile: prof.name,
      cpu: prof.cpu,
      loadMs,
      loadScriptMs: Math.round(loadMetrics.ScriptDuration * 1000),
      scroll: frameData,
      scrollScriptMs: scriptScrollMs,
      scrollLayoutMs: layoutScrollMs,
      scrollRecalcMs: recalcScrollMs,
      trace: path.basename(traceFile),
    };
    report.profiles.push(entry);

    const s = frameData || {};
    console.log(`[${prof.name}] load ${loadMs}ms | scroll fps ${s.fps} (avg ${s.avgFrameMs}ms, max ${s.maxFrameMs}ms) | jank ${s.jankFrames} long ${s.longFrames} | longtasks ${(s.longtasks || []).length} | scrollScript ${scriptScrollMs}ms layout ${layoutScrollMs}ms recalc ${recalcScrollMs}ms`);
    await client.detach();
    await page.close();
  }

  await browser.close();
  server.close();

  await writeFile(path.join(OUT, 'perf.json'), JSON.stringify(report, null, 2));

  const lines = ['# Runtime performance (throttled)', ''];
  lines.push('| profile | load | scroll FPS | avg frame | max frame | jank>25ms | long>50ms | longtasks | scroll script/layout/recalc |');
  lines.push('|---|---|---|---|---|---|---|---|---|');
  for (const p of report.profiles) {
    const s = p.scroll || {};
    lines.push(`| ${p.profile} | ${p.loadMs}ms | ${s.fps} | ${s.avgFrameMs}ms | ${s.maxFrameMs}ms | ${s.jankFrames} | ${s.longFrames} | ${(s.longtasks||[]).length} | ${p.scrollScriptMs}/${p.scrollLayoutMs}/${p.scrollRecalcMs}ms |`);
  }
  await writeFile(path.join(OUT, 'perf-summary.md'), lines.join('\n'));
  console.log(`\nWrote ${path.relative(ROOT, path.join(OUT, 'perf.json'))} + perf-summary.md`);
}

run().catch((e) => { console.error(e); process.exit(2); });
