# JoonJob UI/UX fix — Round 3 (homepage: no thumbnails, no dates in Latest Updates)

User feedback (2026-11-28 ~07:49 IST, after round 2):
1. "Home page par thumbnail show kyu kar rhe hai? Aise me toh achha nahi hai na"
2. "Grid row me date add maat karo jo jo latest update me show ho rha hai"

## Changes (homepage only, all 3 locales)

- `src/components/PostCard.astro`: new `media` prop (default `true`). When
  `false`, the whole 16:9 cover block (image or "J" placeholder) is skipped.
  Category listings and RelatedPosts keep `media` default → covers unchanged.
- `src/components/pages/HomePage.astro`:
  - Job Updates + Exam Results grids pass `media={false}` → clean text-only
    cards (badge + date meta, title, 2-line excerpt, deadline badge). The
    3-grid structure is unchanged; cards do not look empty.
  - Latest Updates rows are title-only — the `<time>` element removed, plus
    the scoped `.update-list a` / `.update-list time` CSS that pushed the
    date right. `formatDate` import removed (now unused).
- Dates are NOT touched anywhere else: grid cards, category pages, detail
  pages, search all keep their dates.

## Unchanged (no regressions)

- 3-grid homepage, red `#dc2626` / `#991919`, round-2 `.wrap` left/right
  padding, top/bottom spacing. No JobAssam content/logo/AdSense IDs.

## Verification

- `pnpm build` ✅ (Pagefind 96 pages), `astro check` 0 errors / 0 warnings,
  `scripts/check-seo.mjs` all pass (96/96, hreflang 222/222, 0 jobassam hits).
- dist checks: homepage en/hi/as = 0 `<a class="post-card__media">`, 0 `<img>`,
  0 `<time>` inside `.update-list`; `/category/job/` still has 4 media
  anchors + 4 images.
- `scripts/fix-shots.mjs` (17 pages × 5 widths): **85/85 checks pass**.
- Read by eye: `home-en-360.png` (Latest Updates title-only, text-only cards),
  `home-en-1280-top.png` (3-col text cards, no dates in list),
  `home-hi-360-top.png` (same in Hindi), `category-job-360-top.png`
  (covers still there on category).
- Screenshots: `qa/round3-home/` (gitignored).

## Deploy

- Commit + push to main, GitHub Actions deploy, live curl-verify
  (`/`, `/hi/`, `/as/`, `/category/job/` → 200, changes confirmed in live HTML).
