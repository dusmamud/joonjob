# UI/UX Fix — Round 2: left/right padding (found by reading screenshots, 2026-11-28)

User report (after round 1, checked on his phone): "Abhi bhi bohat saare
pages me proper padding yani margin nahi hai from left and side, top aur
bottom thik hai."

Source: `qa/padding-baseline/*.png` (build at HEAD a1e5344, 360/390/768/1024/
1280, 17 page types). Metrics were all PASS (no overflow) — this defect is
invisible to scrollWidth checks; it only shows by eye.

## Root cause

**No page template ever used the `.wrap` container.** `.wrap`
(`mx-auto w-full max-w-6xl px-4`) existed in `global.css` but only Header
and Footer used it internally. All four page templates (HomePage,
CategoryPage, PostDetail, StaticPage) plus the search route rendered
directly into `<main>`, which had zero horizontal padding and no max-width.
That is why top/bottom looked fine (header + `main { padding-top: 1rem }`
+ footer) while left/right had no gutter at all.

## Defects (by page type, all widths 360–1280)

1. **Homepage (en/hi/as) — worst on mobile, broken on desktop too.**
   Red section bars ("Latest Updates" / "Job Updates" / "Exam Results")
   run full-bleed, edge to edge. The Latest Updates list rows and the post
   cards touch both screen edges. On desktop the content spans the full
   1280px with no max-width, while the header/nav sit inside the centred
   1152px container — content and header edges do not line up at all.
2. **Category listings — text actually CLIPPED.** At 360px the H1 ("Job")
   starts at x=0 and its first letter is cut by the screen edge. The
   filter card and the post grid touch both edges. Same on every category
   (job, results, admit-card, …) and on paginated pages.
3. **Detail pages (job / admit card / result).** Breadcrumbs start at x=0
   ("Home" touches the left edge). Demo/fallback banners touch both edges.
   H1 touches the left edge. Summary table, prose body, Important Links,
   FAQ and Related Posts all touch both edges.
4. **Search (en/hi/as).** "Search Jobs" H1 touches the left edge. The
   input and the red Search button touch both edges. The results card
   touches both edges.
5. **Static pages (About / Contact / Privacy / Disclaimer / Submit Job).**
   H1 clipped at the left edge ("About JoonJob" — the "A" is cut at 360px).
   Prose text touches both edges. On Submit Job the fee box and the
   WhatsApp/Email buttons touch both edges.
6. **Footer was already correct** — it uses `.wrap` internally — which is
   why the user correctly reported top/bottom as fine.
7. **Latent defect exposed by the fix (found in the re-check, not by the
   user):** the demo job detail page has a 4-column exam-pattern table in
   its markdoc body ("Subject / Questions / Marks / Duration", natural
   min-width ≈355px). With the old full-bleed 360px content column it just
   fit; inside the new 328px column it pushed the document to scrollWidth
   371 at 360px — real horizontal overflow. FIX: `.prose table` now
   `display: block; overflow-x: auto`, so wide tables scroll inside their
   own box (same idea as the existing `.table-scroll` wrapper).

## Fix (2 lines, one place)

- `src/layouts/BaseLayout.astro`: `<main data-pagefind-body>` →
  `<main data-pagefind-body class="wrap">` — every page (all 3 locales,
  all templates, search, static) goes through this one `<main>`, so one
  change covers the whole site. No per-page edits, no risk of one page
  drifting out of sync later.
- `src/styles/global.css`: `.wrap` is now `px-4 sm:px-6` (16px gutters on
  phones, 24px from 640px up). Header/Footer use the same `.wrap`, so
  their edges and the page-content edges now align exactly.
- Unchanged on purpose: primary colour #dc2626 / #991919, 3-grid homepage,
  covers, top/bottom spacing (`main { padding-top: 1rem }` untouched),
  all features (i18n, Pagefind, filters, Keystatic).

## Verification

- `qa/padding-fixed/` — fresh screenshots of the same 17 pages × 5 widths,
  read by eye: every page now has a clear left/right gutter at every
  width, content edges align with the header/footer, nothing is clipped.
  The Exam Pattern table on the demo job detail page scrolls inside its
  own box (its "Duration" column is reachable by horizontal swipe, the
  page itself does not scroll sideways).
- First re-check caught 1 regression: detail-job @360px scrollWidth 371
  (the prose table above). Fixed with the `.prose table` rule; second run:
  **85/85 checks passed**, 0 errors, 0 console errors.
- `pnpm build` pass, `astro check` 0 errors, `scripts/check-seo.mjs` pass.
- Live: https://joonjob.pages.dev — all key URLs 200 after deploy.
