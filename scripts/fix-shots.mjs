// fix-shots.mjs — defect-hunt screenshots for the JoonJob UI/UX fix round.
// Uses playwright-core (devDep) + the cached chromium binary (no browser download).
// Usage: node scripts/fix-shots.mjs [baseUrl] [outDir]
//   default base http://127.0.0.1:4173, out qa/fix-round1
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { homedir } from 'node:os';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const outDir = path.resolve(process.argv[3] || 'qa/fix-round1');
const WIDTHS = [360, 390, 768, 1024, 1280];
const PAGES = [
  ['home-en', '/'],
  ['home-hi', '/hi/'],
  ['home-as', '/as/'],
  ['category-job', '/category/job/'],
  ['category-results', '/category/results/'],
  ['detail-job', '/demo-junior-assistant-recruitment-2026/'],
  ['detail-admit', '/demo-field-assistant-admit-card-2026/'],
  ['detail-result', '/demo-field-assistant-result-2026/'],
  ['search', '/search/?q=demo'],
  ['search-hi', '/hi/search/?q=demo'],
  ['search-as', '/as/search/?q=demo'],
  ['submit-job', '/submit-job/'],
  ['about', '/about/'],
  ['contact', '/contact/'],
  ['privacy', '/privacy-policy/'],
  ['disclaimer', '/disclaimer/'],
  ['category-admit', '/category/admit-card/'],
];

const exe = path.join(homedir(), '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
if (!existsSync(exe)) throw new Error('chromium binary not found: ' + exe);
mkdirSync(outDir, { recursive: true });
const report = [];

const browser = await chromium.launch({
  executablePath: exe,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
for (const [name, url] of PAGES) {
  for (const width of WIDTHS) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: 'reduce',
      deviceScaleFactor: 1,
    });
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(base + url, { waitUntil: 'networkidle', timeout: 30000 }).catch((e) => errors.push('NAV: ' + e.message));
    await page.waitForTimeout(500);
    // Scroll through the page like a real user so lazy images actually
    // load before the fullPage capture (otherwise below-fold cards show
    // only their gradient placeholder and we can't judge the real look).
    await page.evaluate(async () => {
      const h = document.body.scrollHeight;
      for (let y = 0; y <= h; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(600);
    const metrics = await page.evaluate(() => {
      const de = document.documentElement;
      const vw = window.innerWidth;
      const wide = [];
      document.querySelectorAll('*').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > vw + 1 || r.right > vw + 1 || r.left < -1) {
          const cls = (el.className && typeof el.className === 'string' ? el.className : '').slice(0, 80);
          wide.push({ tag: el.tagName.toLowerCase(), cls, w: Math.round(r.width), left: Math.round(r.left), right: Math.round(r.right) });
        }
      });
      // keep the 5 widest offenders
      wide.sort((a, b) => b.right - a.right);
      return {
        scrollW: de.scrollWidth, innerW: vw,
        overflow: de.scrollWidth > vw + 1,
        offenders: wide.slice(0, 5),
      };
    });
    const file = `${name}-${width}.png`;
    await page.screenshot({ path: path.join(outDir, file), fullPage: true });
    // also a viewport-only shot of the first screen (what a phone user sees first)
    const fileTop = `${name}-${width}-top.png`;
    await page.screenshot({ path: path.join(outDir, fileTop), fullPage: false });
    const ok = !metrics.overflow && errors.length === 0;
    report.push({ page: name, url, width, ...metrics, errors });
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} @${width}px  scrollW=${metrics.scrollW}${metrics.overflow ? ' OVERFLOW' : ''}${errors.length ? ` ERRORS: ${errors.join(' | ')}` : ''}${metrics.offenders.length ? ` offenders: ${JSON.stringify(metrics.offenders)}` : ''}`);
    await page.close();
  }
}
await browser.close();
writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
const fails = report.filter((r) => r.overflow || r.errors.length);
console.log(fails.length === 0 ? `\nAll ${report.length} checks passed.` : `\n${fails.length}/${report.length} checks FAILED — see ${outDir}/report.json`);
process.exit(0);
