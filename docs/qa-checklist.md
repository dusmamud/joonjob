# JoonJob — Pre-launch QA checklist (Track D)

Run in order. Tick each item only after actually checking it, not from memory.

## 1. Build & deploy
- [ ] `pnpm install` passes with no errors.
- [ ] `pnpm build` passes (Astro + Keystatic + Tailwind).
- [ ] `pagefind --site dist` (postbuild) runs and `dist/pagefind/` exists.
- [ ] `node scripts/check-seo.mjs` prints all PASS and exits 0.
- [ ] Deployed site (https://joonjob.pages.dev) returns 200 on `/`.

## 2. Keystatic admin
- [ ] `/keystatic` returns 200 and the admin UI loads.
- [ ] Can create / edit / publish a test post from the admin (then delete it).
- [ ] Keystatic Cloud project key is the REAL one from the client
      (placeholder `joonjob/joonjob` must NOT ship — see §7).

## 3. i18n — language switcher (3 sample pages)
Check the switcher (English | हिन्दी | অসমীয়া) on each of these, in all
3 locales — it must open the SAME page in the other language, not the homepage:
- [ ] Homepage: `/` → `/hi/` → `/as/`
- [ ] One post page: `/<slug>/` → `/hi/<slug>/` → `/as/<slug>/`
- [ ] One category page: `/category/<slug>/` → `/hi/category/<slug>/` → `/as/category/<slug>/`
- [ ] No auto-redirect on browser language (suggestion banner at most).
- [ ] Untranslated pages fall back to English with the fallback banner,
      and are `noindex` (per blueprint §11).
- [ ] `/as/` pages load Noto Sans Bengali (see `src/lib/as-fonts.md`);
      `/` and `/hi/` pages do NOT load it.
- [ ] `hreflang` on each page lists ONLY the locales that actually exist
      for that page, plus `x-default` → English.

## 4. Filters (listing / category pages)
- [ ] Qualification dropdown filters cards (try Graduate + 10th Pass).
- [ ] Department dropdown lists only departments present in the posts.
- [ ] Location dropdown lists only locations present in the posts.
- [ ] "Closing soon" shows only posts with lastDate within 7 days
      (expired posts excluded).
- [ ] Sort "Newest" and "Last date" both reorder correctly;
      posts without a lastDate sort last under "Last date".
- [ ] Result count ("Showing X of Y jobs") updates on every change.
- [ ] Cards carry the data-attribute contract in
      `src/components/Filters.astro` (header comment):
      `data-qualification`, `data-department`, `data-location`,
      `data-lastdate` (ISO), `data-published` (ISO).

## 5. Search
- [ ] Header search navigates to `/search/?q=...` (locale-aware:
      `/hi/search/?q=...`, `/as/search/?q=...`).
- [ ] Search page returns results for a known post title keyword.
- [ ] Results show title + excerpt + date, and links open the right post.
- [ ] A nonsense query shows the "no results" message, not an error.
- [ ] Before the Pagefind index is built, the page shows the
      "search index not built yet" message (no JS crash).

## 6. SEO / performance spot-checks
- [ ] Every page: `<html lang>`, self-canonical, hreflang (see check-seo.mjs).
- [ ] Post pages: JSON-LD present and valid — Organization, WebSite
      (with SearchAction), BlogPosting, JobPosting, BreadcrumbList, FAQ
      (where an FAQ block exists). Spot-check 2 posts in Google's
      Rich Results Test.
- [ ] `sitemap.xml` exists, lists posts, and `robots.txt` exists
      (must `Disallow: /search/`).
- [ ] PageSpeed spot-check: homepage + 1 post page, mobile + desktop
      (record scores; no fixed pass mark set — report the numbers).
- [ ] No page contains the string `jobassam` (case-insensitive),
      and no copied content, logo, or AdSense IDs from the reference site
      anywhere (see check-seo.mjs check (e)).

## 7. Placeholders for the client (must be filled before real launch)
| Placeholder | Status |
|---|---|
| Logo (site logo + favicon) | ⏳ client to supply |
| Contact details (phone / WhatsApp / email / address) | ⏳ client to supply |
| Google AdSense IDs + `ads.txt` | ⏳ client to supply (own account only) |
| Keystatic Cloud project key | ⏳ client to send (config placeholder `joonjob/joonjob` for now) |
| Google / Bing verification meta tags | ⏳ add once Search Console is set up |

## 8. Seed content
- [ ] All seed posts carry a visible DEMO banner (client replaces them
      before launch).
- [ ] No seed post text is copied from the reference site.
- [ ] 13 categories all exist and each has at least one post or an
      intentional empty state.
