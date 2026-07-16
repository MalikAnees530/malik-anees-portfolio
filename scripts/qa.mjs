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

const WIDTHS = [375, 414, 768, 1024, 1280, 1440, 1920];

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
    if (/^w\d+\.png$/.test(name) || name === 'report.json' || name === 'summary.md') {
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

  for (const width of WIDTHS) {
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

    await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
    await page.goto(base, { waitUntil: 'networkidle0', timeout: 60000 });
    // let intro/scroll animations settle
    await new Promise((r) => setTimeout(r, 1200));

    // horizontal overflow check
    const overflow = await page.evaluate(() => {
      const de = document.documentElement;
      const scrollW = Math.max(de.scrollWidth, document.body.scrollWidth);
      return { scrollW, clientW: de.clientWidth, overflow: scrollW - de.clientWidth };
    });

    // full-page screenshot
    const shot = path.join(OUT, `w${width}.png`);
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

    report.widths[width] = {
      overflowPx: overflow.overflow,
      hasHorizontalScroll: overflow.overflow > 1,
      consoleErrors,
      pageErrors,
      failedRequests,
      axeViolations: axe,
      screenshot: path.basename(shot),
    };

    const flag = (overflow.overflow > 1 || consoleErrors.length || pageErrors.length || axe.length || failedRequests.length) ? 'ISSUES' : 'clean';
    console.log(`w${width}: ${flag} | overflow ${overflow.overflow}px | console ${consoleErrors.length} | pageErr ${pageErrors.length} | 404s ${failedRequests.length} | axe ${axe.length}`);
    await page.close();
  }

  await browser.close();
  server.close();

  // stamp time from process (Date.now is fine in a normal node script)
  report.generatedAt = new Date().toISOString();
  await writeFile(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));

  // human summary
  let totalAxe = 0, totalConsole = 0, totalOverflow = 0, total404 = 0;
  const lines = ['# QA report', '', `Generated: ${report.generatedAt}`, `Base: ${base}`, ''];
  lines.push('| width | overflow | console err | page err | 404s | axe |');
  lines.push('|---|---|---|---|---|---|');
  for (const w of WIDTHS) {
    const r = report.widths[w];
    totalAxe += r.axeViolations.length;
    totalConsole += r.consoleErrors.length + r.pageErrors.length;
    totalOverflow += r.hasHorizontalScroll ? 1 : 0;
    total404 += r.failedRequests.length;
    lines.push(`| ${w} | ${r.overflowPx}px | ${r.consoleErrors.length} | ${r.pageErrors.length} | ${r.failedRequests.length} | ${r.axeViolations.length} |`);
  }
  lines.push('', `**Totals:** axe ${totalAxe}, console/page errors ${totalConsole}, widths with horizontal scroll ${totalOverflow}, failed requests ${total404}.`, '');
  if (totalAxe) {
    lines.push('## axe violations (detail)', '');
    for (const w of WIDTHS) {
      for (const v of report.widths[w].axeViolations) {
        lines.push(`- [w${w}] **${v.id}** (${v.impact}): ${v.help} — ${v.nodes.join(', ')}`);
      }
    }
  }
  await writeFile(path.join(OUT, 'summary.md'), lines.join('\n'));

  console.log('\nWrote qa-report/report.json, qa-report/summary.md, and screenshots.');
  const clean = totalAxe === 0 && totalConsole === 0 && totalOverflow === 0 && total404 === 0;
  console.log(clean ? 'RESULT: CLEAN' : 'RESULT: ISSUES FOUND (see summary.md)');
  process.exitCode = clean ? 0 : 1;
}

run().catch((e) => { console.error(e); process.exit(2); });
