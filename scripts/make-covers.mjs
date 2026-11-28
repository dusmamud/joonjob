// make-covers.mjs — branded 16:9 covers for every seed post (same design
// language as demo-cover-1/2/3: red gradient, JoonJob wordmark, eyebrow,
// title, subtitle, footer). Also wires the `cover:` frontmatter field into
// posts that lack one (English + hi/as translations reuse the English cover).
import sharp from 'sharp';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const OUT = 'src/assets/images/posts';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function coverSvg(lines, subtitle) {
  const titleSize = lines.length > 1 ? 78 : 84;
  const y0 = lines.length > 1 ? 395 : 425;
  const title = lines.map((ln, i) => `<text x="108" y="${y0 + i * 88}" font-family="Arial, Helvetica, sans-serif" font-size="${titleSize}" font-weight="bold" fill="#ffffff">${esc(ln)}</text>`).join('');
  const subY = y0 + (lines.length - 1) * 88 + 62;
  const ruleY = subY + 42;
  const footY = ruleY + 42;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#e02828"/><stop offset="1" stop-color="#991b1b"/>
  </linearGradient></defs>
  <rect width="1200" height="675" fill="url(#g)"/>
  <circle cx="1060" cy="40" r="300" fill="#ffffff" opacity="0.07"/>
  <circle cx="980" cy="110" r="185" fill="#ffffff" opacity="0.08"/>
  <circle cx="-70" cy="720" r="230" fill="#ffffff" opacity="0.06"/>
  <rect x="108" y="86" width="14" height="62" rx="7" fill="#ffffff"/>
  <text x="142" y="138" font-family="Arial, Helvetica, sans-serif" font-size="62" font-weight="bold" fill="#ffffff">JoonJob</text>
  <text x="110" y="300" font-family="Arial, Helvetica, sans-serif" font-size="29" letter-spacing="6" fill="#fecaca">ASSAM JOBS • DEMO</text>
  ${title}
  <text x="110" y="${subY}" font-family="Arial, Helvetica, sans-serif" font-size="35" fill="#fde7e7">${esc(subtitle)}</text>
  <rect x="110" y="${ruleY}" width="250" height="7" rx="3.5" fill="#ffffff" opacity="0.9"/>
  <text x="110" y="${footY}" font-family="Arial, Helvetica, sans-serif" font-size="27" fill="#fde7e7">joonjob.in — Assam Jobs, Admit Cards, Results</text>
</svg>`;
}

// [file, title lines, subtitle]
const COVERS = [
  ['demo-cover-4.png', ['Diploma', 'Admission'], 'Session 2026–27 — Sample Post'],
  ['demo-cover-5.png', ['Field Assistant'], 'Admit Card 2026 — Sample Post'],
  ['demo-cover-6.png', ['Field Assistant'], 'Recruitment 2026 — Sample Post'],
  ['demo-cover-7.png', ['Field Assistant'], 'Final Selection — Sample Post'],
  ['demo-cover-8.png', ['Junior Assistant'], 'Merit List — Sample Post'],
  ['demo-cover-9.png', ['Merit Scholarship'], 'Class 10 Students — Sample Post'],
  ['demo-cover-10.png', ['Youth Skill', 'Development'], 'Grant — Sample Post'],
  ['demo-cover-11.png', ['Field Assistant'], 'Written Exam Syllabus — Sample Post'],
  ['demo-cover-12.png', ['Office Peon'], 'Recruitment 2025 — Sample Post'],
];

for (const [file, lines, subtitle] of COVERS) {
  const out = path.join(OUT, file);
  await sharp(Buffer.from(coverSvg(lines, subtitle))).png().toFile(out);
  console.log('wrote', out);
}

// [post file (relative to src/content/posts), cover file]
const WIRE = [
  ['2026/demo-diploma-admission-2026-27.mdoc', 'demo-cover-4.png'],
  ['2026/demo-field-assistant-admit-card-2026.mdoc', 'demo-cover-5.png'],
  ['2026/demo-field-assistant-recruitment-2026.mdoc', 'demo-cover-6.png'],
  ['2026/demo-field-assistant-result-2026.mdoc', 'demo-cover-7.png'],
  ['2026/demo-junior-assistant-result-2026.mdoc', 'demo-cover-8.png'],
  ['2026/demo-merit-scholarship-class-10-2026.mdoc', 'demo-cover-9.png'],
  ['2026/demo-youth-skill-development-scheme-2026.mdoc', 'demo-cover-10.png'],
  ['2025/demo-field-assistant-syllabus-2025.mdoc', 'demo-cover-11.png'],
  ['2025/demo-office-peon-recruitment-2025.mdoc', 'demo-cover-12.png'],
  ['2026/hi/demo-junior-assistant-recruitment-2026.mdoc', 'demo-cover-1.png'],
  ['2026/hi/demo-lower-primary-teacher-recruitment-2026.mdoc', 'demo-cover-2.png'],
  ['2026/as/demo-junior-assistant-recruitment-2026.mdoc', 'demo-cover-1.png'],
  ['2026/as/demo-lower-primary-teacher-recruitment-2026.mdoc', 'demo-cover-2.png'],
];

for (const [rel, cover] of WIRE) {
  const p = path.join('src/content/posts', rel);
  let text = readFileSync(p, 'utf8');
  if (/^cover:/m.test(text)) { console.log('skip (has cover):', rel); continue; }
  const line = `cover: '@assets/images/posts/${cover}'`;
  // Insert after the `locale:` line in frontmatter.
  text = text.replace(/^locale: .+$/m, (m) => `${m}\n${line}`);
  writeFileSync(p, text);
  console.log('wired cover into', rel);
}
console.log('done');
