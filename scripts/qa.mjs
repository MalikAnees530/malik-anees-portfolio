// scripts/qa.mjs — portfolio QA harness
// Serves the site on a local port, drives Chrome via puppeteer-core, and at each
// target width: screenshots the page, runs axe-core, and records console errors,
// page errors, failed requests, and any horizontal overflow. Output -> qa-report/.
//
// Run:  node scripts/qa.mjs
// Requires: puppeteer-core + axe-core (devDependencies) and a local Chrome.

import http from 'node:http';
import { readFile, mkdir, writeFile, rm, readdir } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer-core');
const axePath = require.resolve('axe-core/axe.min.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'qa-report');
const PORT = 8123;

// Viewport matrix: phone/tablet/desktop widths (mobile emulation ≤ 834 so
// pointer:coarse CSS + touch-target rules are exercised), landscape phone,
// folded + unfolded foldable, ultra-wide, and a 200%-zoom equivalent
// (browser zoom halves the CSS viewport: 1280 window @200% == 640px layout).
const VIEWPORTS = [
  { label: 'w320',      width: 320,  height: 658,  mobile: true },
  { label: 'w360',      width: 360,  height: 740,  mobile: true },
  { label: 'w375',      width: 375,  height: 812,  mobile: true },
  { label: 'w390',      width: 390,  height: 844,  mobile: true },
  { label: 'w414',      width: 414,  height: 896,  mobile: true },
  { label: 'w768',      width: 768,  height: 1024, mobile: true },
  { label: 'w834',      width: 834,  height: 1194, mobile: true },
  { label: 'w1024',     width: 1024, height: 900 },
  { label: 'w1280',     width: 1280, height: 900 },
  { label: 'w1440',     width: 1440, height: 900 },
  { label: 'w1920',     width: 1920, height: 1080 },
  { label: 'w2560',     width: 2560, height: 1200 },
  { label: 'landscape', width: 844,  height: 390,  mobile: true },
  { label: 'fold280',   width: 280,  height: 653,  mobile: true },
  { label: 'fold653',   width: 653,  height: 841,  mobile: true },
  { label: 'zoom200',   width: 640,  height: 450 },
];

// Resolve a Chrome/Edge binary (env override wins).
const CHROME =
  process.env.CHROME_PATH ||
  [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ].find((p) => {
    try { require('node:fs').accessSync(p); return true; } catch { return false; }
  });

const MIME = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2',
  '.pdf': 'application/pdf', '.ico': 'image/x-icon',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer(async (req, res) => {
      try {
        let urlPath = decodeURIComponent(req.url.split('?')[0]);
        if (urlPath === '/') urlPath = '/index.html';
        const filePath = path.join(ROOT, urlPath);
        if (!filePath.startsWith(ROOT)) { res.writeHead(403).end(); return; }
        const ext = path.extname(filePath).toLowerCase();
        res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
        createReadStream(filePath)
          .on('error', () => { res.writeHead(404).end('Not found'); })
          .pipe(res);
      } catch {
        res.writeHead(500).end();
      }
    });
    server.listen(PORT, () => resolve(server));
  });
}

async function run() {
  if (!CHROME) throw new Error('No Chrome/Edge binary found. Set CHROME_PATH.');
  await mkdir(OUT, { recursive: true });
  // Clear only this harness's own top-level output — never recurse into
  // sibling report dirs (baseline/, final/) that other runs own.
  for (const name of await readdir(OUT).catch(() => [])) {
    if (/^(w\d+|landscape|fold\d+|zoom\d+)\.png$/.test(name) || name === 'report.json' || name === 'summary.md') {
      await rm(path.join(OUT, name), { force: true });
    }
  }
  const axeSrc = await readFile(axePath, 'utf8');

  const server = await startServer();
  const base = `http://localhost:${PORT}/`;
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-color-profile=srgb'],
  });

  const report = { base, generatedAt: null, widths: {} };

  for (const vp of VIEWPORTS) {
    const page = await browser.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    const failedRequests = [];

    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', (e) => pageErrors.push(String(e)));
    page.on('requestfailed', (r) => {
      const u = r.url();
      if (u.startsWith('data:')) return;
      failedRequests.push(`${u} — ${r.failure()?.errorText || 'failed'}`);
    });
    // requestfailed only fires on network-level failures; an HTTP 4xx/5xx is a
    // "successful" request. Count those as failed too.
    page.on('response', (res) => {
      if (res.status() >= 400 && !res.url().startsWith('data:')) {
        failedRequests.push(`${res.url()} — HTTP ${res.status()}`);
      }
    });

    await page.setViewport({
      width: vp.width, height: vp.height, deviceScaleFactor: 1,
      isMobile: !!vp.mobile, hasTouch: !!vp.mobile,
    });
    await page.goto(base, { waitUntil: 'networkidle0', timeout: 60000 });
    // wait for the loading screen to lift (it removes itself from the DOM)
    await page.waitForFunction(() => !document.getElementById('preloader'), { timeout: 15000 });
    // let intro/scroll animations settle
    await new Promise((r) => setTimeout(r, 1200));

    // horizontal overflow check — plus fixed-header fit: overflow-x:hidden can
    // silently CLIP fixed elements (found: menu button cut off at 280px), which
    // scrollWidth never sees. Verify every visible header child sits fully
    // inside the viewport and the brand doesn't overlap the menu button.
    const overflow = await page.evaluate(() => {
      const de = document.documentElement;
      const scrollW = Math.max(de.scrollWidth, document.body.scrollWidth);
      const clipped = [];
      for (const el of document.querySelectorAll('.site-nav *')) {
        const s = getComputedStyle(el);
        if (s.display === 'none' || s.visibility === 'hidden') continue;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && (r.right > innerWidth + 0.5 || r.left < -0.5)) {
          clipped.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} [${Math.round(r.left)},${Math.round(r.right)}] vs vw ${innerWidth}`);
        }
      }
      const brand = document.querySelector('.brand')?.getBoundingClientRect();
      const toggle = document.querySelector('.menu-toggle');
      if (brand && toggle && getComputedStyle(toggle).display !== 'none') {
        const t = toggle.getBoundingClientRect();
        if (brand.right > t.left) clipped.push(`brand overlaps menu-toggle by ${Math.round(brand.right - t.left)}px`);
      }
      return { scrollW, clientW: de.clientWidth, overflow: scrollW - de.clientWidth, clipped };
    });

    // touch-target audit (touch viewports only): visible interactive elements
    // must be ≥44px tall; sub-44px-wide inline TEXT links are the documented
    // WCAG inline exception, but real controls (buttons, chips) must be ≥44
    // both ways. Also flag any two targets whose rects sit closer than 8px.
    const touchTargets = vp.mobile ? await page.evaluate(() => {
      const els = [...document.querySelectorAll('a[href], button')].filter((el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && s.visibility !== 'hidden';
      });
      const inline = (el) => el.tagName === 'A' && getComputedStyle(el).display.startsWith('inline') && !el.classList.contains('button');
      const small = [];
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.height < 44 || (r.width < 44 && !inline(el))) {
          small.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} "${(el.textContent || '').trim().slice(0, 24)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
        }
      }
      const tooClose = [];
      for (let i = 0; i < els.length; i++) {
        for (let j = i + 1; j < els.length; j++) {
          if (els[i].contains(els[j]) || els[j].contains(els[i])) continue;
          const a = els[i].getBoundingClientRect(), b = els[j].getBoundingClientRect();
          const gapX = Math.max(a.left, b.left) - Math.min(a.right, b.right);
          const gapY = Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom);
          if (gapX < 0 && gapY < 0) continue; // overlapping/nested layout quirk — reported via size
          const gap = Math.max(gapX, gapY);
          if (gap >= 0 && gap < 8 && (Math.min(a.width, a.height) < 44 || Math.min(b.width, b.height) < 44)) {
            tooClose.push(`${(els[i].textContent || '').trim().slice(0, 14)} ↔ ${(els[j].textContent || '').trim().slice(0, 14)} gap ${gap.toFixed(1)}px`);
          }
        }
      }
      return { small, tooClose: tooClose };
    }) : { small: [], tooClose: [] };

    // full-page screenshot
    const shot = path.join(OUT, `${vp.label}.png`);
    await page.screenshot({ path: shot, fullPage: true });

    // axe
    await page.evaluate(axeSrc);
    const axe = await page.evaluate(async () => {
      // eslint-disable-next-line no-undef
      const r = await axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      });
      return r.violations.map((v) => ({
        id: v.id, impact: v.impact, help: v.help,
        nodes: v.nodes.map((n) => n.target.join(' ')).slice(0, 5),
      }));
    });

    report.widths[vp.label] = {
      viewport: `${vp.width}x${vp.height}${vp.mobile ? ' touch' : ''}`,
      overflowPx: overflow.overflow,
      hasHorizontalScroll: overflow.overflow > 1,
      headerClipped: overflow.clipped,
      consoleErrors,
      pageErrors,
      failedRequests,
      axeViolations: axe,
      touchTargetsTooSmall: touchTargets.small,
      touchTargetsTooClose: touchTargets.tooClose,
      screenshot: path.basename(shot),
    };

    const flag = (overflow.overflow > 1 || overflow.clipped.length || consoleErrors.length || pageErrors.length || axe.length || failedRequests.length || touchTargets.small.length || touchTargets.tooClose.length) ? 'ISSUES' : 'clean';
    console.log(`${vp.label}: ${flag} | overflow ${overflow.overflow}px | clip ${overflow.clipped.length} | console ${consoleErrors.length} | pageErr ${pageErrors.length} | 404s ${failedRequests.length} | axe ${axe.length} | touch ${touchTargets.small.length}/${touchTargets.tooClose.length}`);
    await page.close();
  }

  await browser.close();
  server.close();

  // stamp time from process (Date.now is fine in a normal node script)
  report.generatedAt = new Date().toISOString();
  await writeFile(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));

  // human summary
  let totalAxe = 0, totalConsole = 0, totalOverflow = 0, total404 = 0, totalTouch = 0, totalClip = 0;
  const lines = ['# QA report', '', `Generated: ${report.generatedAt}`, `Base: ${base}`, ''];
  lines.push('| viewport | size | overflow | console err | page err | 404s | axe | touch small/close |');
  lines.push('|---|---|---|---|---|---|---|---|');
  for (const vp of VIEWPORTS) {
    const r = report.widths[vp.label];
    totalAxe += r.axeViolations.length;
    totalConsole += r.consoleErrors.length + r.pageErrors.length;
    totalOverflow += r.hasHorizontalScroll ? 1 : 0;
    total404 += r.failedRequests.length;
    totalTouch += r.touchTargetsTooSmall.length + r.touchTargetsTooClose.length;
    totalClip += r.headerClipped.length;
    lines.push(`| ${vp.label} | ${r.viewport} | ${r.overflowPx}px | ${r.consoleErrors.length} | ${r.pageErrors.length} | ${r.failedRequests.length} | ${r.axeViolations.length} | ${r.touchTargetsTooSmall.length}/${r.touchTargetsTooClose.length} |`);
  }
  lines.push('', `**Totals:** axe ${totalAxe}, console/page errors ${totalConsole}, viewports with horizontal scroll ${totalOverflow}, failed requests ${total404}, touch-target issues ${totalTouch}, header clipping ${totalClip}.`, '');
  for (const [title, key] of [['axe violations', 'axeViolations'], ['touch targets too small', 'touchTargetsTooSmall'], ['touch targets too close', 'touchTargetsTooClose'], ['header clipping', 'headerClipped']]) {
    const any = VIEWPORTS.some((vp) => report.widths[vp.label][key].length);
    if (!any) continue;
    lines.push(`## ${title} (detail)`, '');
    for (const vp of VIEWPORTS) {
      for (const v of report.widths[vp.label][key]) {
        lines.push(typeof v === 'string'
          ? `- [${vp.label}] ${v}`
          : `- [${vp.label}] **${v.id}** (${v.impact}): ${v.help} — ${v.nodes.join(', ')}`);
      }
    }
    lines.push('');
  }
  await writeFile(path.join(OUT, 'summary.md'), lines.join('\n'));

  console.log('\nWrote qa-report/report.json, qa-report/summary.md, and screenshots.');
  const clean = totalAxe === 0 && totalConsole === 0 && totalOverflow === 0 && total404 === 0 && totalTouch === 0 && totalClip === 0;
  console.log(clean ? 'RESULT: CLEAN' : 'RESULT: ISSUES FOUND (see summary.md)');
  process.exitCode = clean ? 0 : 1;
}

run().catch((e) => { console.error(e); process.exit(2); });
