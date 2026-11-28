# UI/UX Fix — Round 1 defect list (found by reading screenshots, 2026-11-28)

Source: `qa/fix-round1/*.png` (live build, 360/390/768/1024/1280). The old QA
claimed 60/60 visual pass — it only measured scrollWidth; it never judged
whether the page LOOKED clean. These are all judged by eye.

## Defects (by severity)

1. **Red "J" placeholder wall (BIGGEST).** Only 3 of 12 posts have a cover, so
   the homepage / category / related-posts grids are dominated by giant
   solid-red 16:9 blocks with a huge "J". Looks unfinished vs JobAssam's real
   thumbnails. FIX: branded covers for ALL seed posts (same design language
   as demo-cover-1/2/3).
2. **Header tagline wraps to 2 lines at 360–390px** ("Assam Govt Jobs, Results
   & Admit Cards"), making the header tall and cramped. FIX: hide tagline
   below `sm`.
3. **Latest Updates shows only 2 items** (featured-only) while JobAssam shows
   12; its section bar has no "View all" pill, unlike Job/Results bars.
   FIX: latest 12 posts (newest first) + View All pill.
4. **Filter bar cramped on mobile**: Qualification/Department sit side-by-side
   in half-width columns, then Location/Sort full-width — inconsistent rows,
   small tap targets. FIX: white card container, stacked full-width fields
   on mobile, 44px+ tap targets, 16px font (no iOS auto-zoom).
5. **Breadcrumbs wrap to 3 lines** on mobile (long post title). FIX: truncate
   the current-page crumb with ellipsis, single line.
6. **Summary table cramped on mobile**: 40%-wide `<th>` squeezes values into
   3-line wraps. FIX: stack rows on <640px (label above value).
7. **Detail H1 too large on mobile** (1.6rem, wraps to 3 lines). FIX: 1.35rem
   below 640px.
8. **Search page unstyled**: `.search-box` / `.search-results` / `.skeleton`
   have ZERO CSS — the input looks like plain text; results are a dense wall
   of long excerpts with yellow `<mark>` spam. FIX: full styling (bordered
   input + red button, stacked on mobile; results as clean separated rows
   with 2-line-clamped excerpts; soft red-tinted mark highlight).
9. **Card media blank-white while lazy images load** (seen in detail-page
   Related Posts: a tall white hole where a cover should be). FIX: branded
   red-gradient background on `.post-card__media` so unloaded areas never
   look broken.
10. **Desktop nav only from lg (1024px)**: at 768px the hamburger shows
    despite ample space. FIX: red nav bar from `md` (768px), hamburger only
    below `md`.
11. **Footer social pills wrap 3+1** awkwardly at 360px. FIX: 2-column grid.
12. **Important Links rows cramped on mobile**: link title wraps to 3 lines
    next to the note column. FIX: stack title above note below 640px.
13. **First content sits flush under the sticky header** (no breathing room).
    FIX: `main { padding-top: 1rem }`.

## Not defects (left as-is)
- Desktop grids look sparse (4 jobs in a 3-column grid) — inherent to demo
  data; real posts will fill it. No fake posts added.
- Excerpt mid-word truncation from line-clamp — standard behaviour.
- About blurb repeats footer text — matches JobAssam's own About section.
