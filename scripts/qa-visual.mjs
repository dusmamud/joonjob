// qa-visual.mjs — responsive visual QA for JoonJob (Playwright, no deps beyond it).
// Usage: NODE_PATH=$(npm root -g) node scripts/qa-visual.mjs [baseUrl]
//   (default base http://127.0.0.1:4173). Or `pnpm add -D playwright` once
//   and run it without NODE_PATH — local node_modules wins.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
// For each page × width (360/390/768/1024/1280): loads the page, reports
// horizontal overflow (scrollWidth > innerWidth), console errors, and saves
// a full-page screenshot to qa/screenshots/. Exits non-zero on overflow or
// console errors. Screenshots are for human review — open them and look.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const WIDTHS = [360, 390, 768, 1024, 1280];
const PAGES = [
  ['home-en', '/'],
  ['home-hi', '/hi/'],
  ['home-as', '/as/'],
  ['category-job', '/category/job/'],
  ['category-empty', '/category/competitive-exam/'],
  ['detail-job', '/demo-junior-assistant-recruitment-2026/'],
  ['detail-admit', '/demo-field-assistant-admit-card-2026/'],
  ['detail-result', '/demo-field-assistant-result-2026/'],
  ['detail-hi', '/hi/demo-junior-assistant-recruitment-2026/'],
  ['search', '/search/?q=demo'],
  ['about', '/about/'],
  ['submit-job', '/submit-job/'],
];

const outDir = path.resolve('qa/screenshots');
mkdirSync(outDir, { recursive: true });
const report = [];

const browser = await chromium.launch();
for (const [name, url] of PAGES) {
  for (const width of WIDTHS) {
    // reducedMotion: screenshots capture below-fold content too — with
    // motion on, .reveal elements below the fold stay at opacity 0 in a
    // fullPage capture. Real users see the animation on scroll.
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(base + url, { waitUntil: 'networkidle', timeout: 30000 }).catch((e) => errors.push('NAV: ' + e.message));
    await page.waitForTimeout(600); // let reveal animations settle
    const overflow = await page.evaluate(() => {
      const de = document.documentElement;
      return { scrollW: de.scrollWidth, innerW: window.innerWidth, overflow: de.scrollWidth > window.innerWidth + 1 };
    });
    const file = `${name}-${width}.png`;
    await page.screenshot({ path: path.join(outDir, file), fullPage: true });
    const ok = !overflow.overflow && errors.length === 0;
    report.push({ page: name, url, width, overflow: overflow.overflow, scrollW: overflow.scrollW, errors });
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} @${width}px  scrollW=${overflow.scrollW}${overflow.overflow ? ' OVERFLOW' : ''}${errors.length ? ` ERRORS: ${errors.join(' | ')}` : ''}`);
    await page.close();
  }
}
await browser.close();
const fails = report.filter((r) => r.overflow || r.errors.length);
writeFileSync(path.resolve('qa/report.json'), JSON.stringify(report, null, 2));
console.log(fails.length === 0 ? `\nAll ${report.length} checks passed.` : `\n${fails.length}/${report.length} checks FAILED — see qa/report.json and qa/screenshots/.`);
process.exit(fails.length === 0 ? 0 : 1);
