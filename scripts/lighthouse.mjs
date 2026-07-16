// scripts/lighthouse.mjs — reproducible Lighthouse runs (mobile + desktop).
// Serves the site locally and audits it with Lighthouse's own throttling
// (mobile preset = simulated Slow 4G + 4x CPU). Writes JSON per form factor.
//
// Usage:  node scripts/lighthouse.mjs [outDir] [formFactors]
//   outDir       default qa-report/lighthouse
//   formFactors  comma list: mobile,desktop (default both)

import http from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const lighthouse = (await import('lighthouse')).default;
const chromeLauncher = await import('chrome-launcher');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(ROOT, process.argv[2] || 'qa-report/lighthouse');
const FORMS = (process.argv[3] || 'mobile,desktop').split(',').map((s) => s.trim());
const PORT = 8125;
process.env.CHROME_PATH = process.env.CHROME_PATH ||
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const MIME = { '.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.avif':'image/avif','.woff2':'font/woff2','.pdf':'application/pdf' };

// gzip text assets: production (Vercel) always serves brotli/gzip over HTTP/2,
// so an uncompressed local server would systematically overstate LCP/FCP.
const COMPRESS = new Set(['.html', '.css', '.js', '.json', '.svg']);
const server = http.createServer((req, res) => {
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
await new Promise((r) => server.listen(PORT, r));
await mkdir(OUT, { recursive: true });

const DESKTOP_EMU = {
  mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false,
};
const MOBILE_EMU = {
  mobile: true, width: 390, height: 844, deviceScaleFactor: 2.625, disabled: false,
};
// Lighthouse's own desktop preset ("desktopDense4G"). Without this, formFactor:
// 'desktop' silently keeps the DEFAULT simulated throttling — mobile Slow-4G +
// 4x CPU — and reports absurd desktop numbers (TBT in the seconds).
const DESKTOP_THROTTLING = {
  rttMs: 40, throughputKbps: 10 * 1024, cpuSlowdownMultiplier: 1,
  requestLatencyMs: 0, downloadThroughputKbps: 0, uploadThroughputKbps: 0,
};

const out = {};
for (const form of FORMS) {
  const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', '--no-sandbox'] });
  try {
    const result = await lighthouse(`http://localhost:${PORT}/`, {
      port: chrome.port,
      output: 'json',
      logLevel: 'error',
      formFactor: form,
      screenEmulation: form === 'mobile' ? MOBILE_EMU : DESKTOP_EMU,
      // desktop uses no/low throttling; mobile keeps Lighthouse's simulated Slow-4G+4xCPU
      throttlingMethod: 'simulate',
      ...(form === 'desktop' ? { throttling: DESKTOP_THROTTLING } : {}),
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    });
    const c = result.lhr.categories;
    const a = result.lhr.audits;
    out[form] = {
      scores: {
        performance: Math.round(c.performance.score * 100),
        accessibility: Math.round(c.accessibility.score * 100),
        bestPractices: Math.round(c['best-practices'].score * 100),
        seo: Math.round(c.seo.score * 100),
      },
      metrics: {
        LCP: a['largest-contentful-paint']?.displayValue,
        CLS: a['cumulative-layout-shift']?.displayValue,
        TBT: a['total-blocking-time']?.displayValue,
        FCP: a['first-contentful-paint']?.displayValue,
        SI: a['speed-index']?.displayValue,
        TTI: a['interactive']?.displayValue,
      },
    };
    console.log(`${form}: ${JSON.stringify(out[form].scores)} | ${JSON.stringify(out[form].metrics)}`);
  } finally {
    try { await chrome.kill(); } catch { /* Windows temp-dir EPERM on cleanup — ignore */ }
  }
}

await writeFile(path.join(OUT, 'lighthouse.json'), JSON.stringify(out, null, 2));
server.close();
console.log(`\nWrote ${path.relative(ROOT, path.join(OUT, 'lighthouse.json'))}`);
