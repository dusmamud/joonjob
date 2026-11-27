// check-seo.mjs — Track D
// Post-build SEO guard for JoonJob. No dependencies, Node only.
// Usage:  node scripts/check-seo.mjs [dist-dir]
//   (run after `pnpm build`; defaults to ./dist)
// Checks:
//   (a) every page has <html lang> and a canonical link; every INDEXABLE
//       page has hreflang links (noindex pages — fallback translations,
//       search — legitimately have none)
//   (b) every hreflang target resolves to a real file in dist (no 404s)
//   (c) sitemap-index.xml exists, lists sitemaps, and together they
//       contain the post URLs (@astrojs/sitemap writes an index)
//   (d) every post page has JSON-LD <script> tags that parse as JSON
//   (e) no page contains the string 'jobassam' (case-insensitive),
//       excluding README files
//   (f) prints PASS/FAIL per check with counts; exits non-zero on failure.
import { readdir, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const distDir = path.resolve(process.argv[2] || 'dist');
const SITE = 'https://joonjob.pages.dev';

// Pages that are NOT post pages (flat-slug post pages live at
// dist/<slug>/index.html or dist/<locale>/<slug>/index.html).
const STATIC_SLUGS = new Set([
  '', 'about', 'contact', 'privacy-policy', 'disclaimer', 'submit-job',
  'search', 'category', 'keystatic',
]);
const LOCALES = new Set(['hi', 'as']);

let failures = 0;
function report(name, ok, detail) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures++;
}

async function walk(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(p, out);
    else if (entry.isFile()) out.push(p);
  }
  return out;
}

// Resolve a site URL path (e.g. /hi/asrb-recruitment/) to a file in dist.
// Returns the file path, or null if nothing matches.
function resolveInDist(urlPath) {
  const clean = urlPath.split('?')[0].split('#')[0];
  const rel = clean.replace(/^\/+/, '').replace(/\/+$/, '');
  const candidates = [
    path.join(distDir, rel, 'index.html'),
    path.join(distDir, `${rel}.html`),
    path.join(distDir, rel),
  ];
  if (rel === '') candidates.unshift(path.join(distDir, 'index.html'));
  return candidates.find((c) => existsSync(c) && !c.endsWith(path.sep)) || null;
}

function isPostPage(relHtmlPath) {
  // rel like "asrb-recruitment/index.html" or "hi/asrb-recruitment/index.html"
  const parts = relHtmlPath.split(path.sep);
  if (parts[parts.length - 1] !== 'index.html') return false;
  const segs = parts.slice(0, -1);
  if (segs.length === 0) return false; // homepage
  let locale = null;
  if (LOCALES.has(segs[0])) { locale = segs.shift(); }
  if (segs.length !== 1) return false; // category/pagination/nested pages
  return !STATIC_SLUGS.has(segs[0]);
}

const allFiles = await walk(distDir).catch(() => {
  console.error(`FAIL  dist directory not found: ${distDir} (run pnpm build first)`);
  process.exit(1);
});
const htmlFiles = allFiles.filter((f) => f.endsWith('.html'));
const htmlRel = htmlFiles.map((f) => path.relative(distDir, f));

// ---- (a) lang + canonical + hreflang on every page ----
let noLang = [], noCanonical = [], noHreflang = [];
const hreflangTargets = []; // { page, href }
for (const file of htmlFiles) {
  const rel = path.relative(distDir, file);
  const html = await readFile(file, 'utf8');
  const htmlTag = html.match(/<html[^>]*>/i)?.[0] ?? '';
  if (!/lang\s*=\s*["'][a-z]{2}(-[A-Z]{2})?["']/i.test(htmlTag)) noLang.push(rel);
  if (!/<link[^>]+rel\s*=\s*["']canonical["']/i.test(html)) noCanonical.push(rel);
  const isNoindex = /<meta[^>]+name\s*=\s*["']robots["'][^>]*content\s*=\s*["'][^"']*noindex/i.test(html);
  const hreflangs = [...html.matchAll(/<link[^>]+rel\s*=\s*["']alternate["'][^>]*>/gi)];
  if (hreflangs.length === 0 && !isNoindex) noHreflang.push(rel);
  for (const tag of hreflangs) {
    const href = tag[0].match(/href\s*=\s*["']([^"']+)["']/i)?.[1];
    if (href) hreflangTargets.push({ page: rel, href });
  }
}
report('(a) <html lang> on every page', noLang.length === 0,
  `${htmlFiles.length - noLang.length}/${htmlFiles.length} pages${noLang.length ? `; missing: ${noLang.slice(0, 5).join(', ')}` : ''}`);
report('(a) canonical on every page', noCanonical.length === 0,
  `${htmlFiles.length - noCanonical.length}/${htmlFiles.length} pages${noCanonical.length ? `; missing: ${noCanonical.slice(0, 5).join(', ')}` : ''}`);
report('(a) hreflang links on every indexable page', noHreflang.length === 0,
  `${htmlFiles.length - noHreflang.length}/${htmlFiles.length} pages${noHreflang.length ? `; missing: ${noHreflang.slice(0, 5).join(', ')}` : ''}`);

// ---- (b) hreflang targets exist in dist ----
const broken = [];
for (const { page, href } of hreflangTargets) {
  let urlPath;
  try { urlPath = new URL(href, SITE).pathname; } catch { urlPath = href; }
  if (!resolveInDist(urlPath)) broken.push(`${page} -> ${href}`);
}
report('(b) hreflang targets exist in dist', broken.length === 0,
  `${hreflangTargets.length - broken.length}/${hreflangTargets.length} targets resolve${broken.length ? `; broken: ${broken.slice(0, 5).join('; ')}` : ''}`);

// ---- (c) sitemap-index.xml exists and covers the posts ----
let sitemapOk = false, sitemapDetail = 'missing';
const sitemapIndexPath = path.join(distDir, 'sitemap-index.xml');
if (existsSync(sitemapIndexPath)) {
  const indexXml = await readFile(sitemapIndexPath, 'utf8');
  const sitemapFiles = [...indexXml.matchAll(/<loc>([^<]+\.xml)<\/loc>/g)].map((m) => m[1].trim());
  const locs = [];
  for (const sm of sitemapFiles) {
    const name = sm.replace(SITE + '/', '');
    const smPath = path.join(distDir, name);
    if (existsSync(smPath)) {
      const xml = await readFile(smPath, 'utf8');
      locs.push(...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()));
    }
  }
  const postPages = htmlRel.filter(isPostPage);
  const postUrls = new Set(postPages.map((rel) => {
    const parts = rel.split(path.sep).slice(0, -1);
    return `${SITE}/${parts.join('/')}/`;
  }));
  const coveredCount = [...postUrls].filter((u) => locs.some((l) => l.replace(/\/$/, '') === u.replace(/\/$/, ''))).length;
  sitemapOk = locs.length > 0 && coveredCount === postUrls.size && postUrls.size > 0;
  sitemapDetail = `${locs.length} URLs in sitemaps (${sitemapFiles.length} sitemap files), ${coveredCount}/${postUrls.size} post pages covered`;
}
report('(c) sitemap-index.xml exists and contains the posts', sitemapOk, sitemapDetail);

// ---- (d) JSON-LD on post pages parses ----
const postFiles = htmlFiles.filter((f) => isPostPage(path.relative(distDir, f)));
let noJsonLd = [], badJsonLd = [];
for (const file of postFiles) {
  const rel = path.relative(distDir, file);
  const html = await readFile(file, 'utf8');
  const scripts = [...html.matchAll(/<script[^>]+type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  if (scripts.length === 0) { noJsonLd.push(rel); continue; }
  for (const [, body] of scripts) {
    try { JSON.parse(body.trim()); } catch { badJsonLd.push(rel); break; }
  }
}
report('(d) post pages have parseable JSON-LD', noJsonLd.length === 0 && badJsonLd.length === 0,
  `${postFiles.length - noJsonLd.length - badJsonLd.length}/${postFiles.length} post pages ok` +
  `${noJsonLd.length ? `; no JSON-LD: ${noJsonLd.slice(0, 5).join(', ')}` : ''}` +
  `${badJsonLd.length ? `; invalid JSON: ${badJsonLd.slice(0, 5).join(', ')}` : ''}`);

// ---- (e) brand/copy guard: no 'jobassam' anywhere (except README) ----
const hits = [];
for (const file of allFiles) {
  if (path.basename(file).toLowerCase().startsWith('readme')) continue;
  if (!/\.(html|xml|txt|json)$/i.test(file)) continue;
  const text = await readFile(file, 'utf8').catch(() => '');
  if (/jobassam/i.test(text)) hits.push(path.relative(distDir, file));
}
report("(e) no 'jobassam' string in dist (brand/copy guard)", hits.length === 0,
  hits.length ? `found in: ${hits.slice(0, 5).join(', ')}` : `${htmlFiles.length} HTML files scanned, 0 hits`);

// ---- summary ----
console.log(failures === 0
  ? `\nAll SEO checks passed (${htmlFiles.length} HTML pages, ${postFiles.length} post pages).`
  : `\n${failures} check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
