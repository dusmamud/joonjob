# JoonJob

Assam jobs portal — govt jobs, admit cards, results, admissions, scholarships
and schemes. Built like jobassam.in in structure, but faster and better:
Astro static pages, Pagefind search, JobPosting schema, and 3 languages
(English default, Hindi `/hi/`, Assamese `/as/`).

> No JobAssam content, logo, or branding is used here. The "J" mark and all
> copy are original.

## Stack

- Astro 5 + TypeScript + Tailwind CSS v4
- Keystatic (Cloud mode) admin at `/keystatic` — React-based, hence the
  React deps (public pages ship zero JS frameworks; only tiny vanilla
  toggles, e.g. the mobile menu)
- `@astrojs/sitemap` (with i18n alternates) + Pagefind (client-side search)
- Cloudflare Pages via GitHub Actions

## Run

```bash
pnpm install
pnpm dev      # local dev server
pnpm build    # astro build + pagefind index (postbuild)
pnpm preview
```

## Deploy

Push to `main` → `.github/workflows/deploy.yml` builds and deploys `dist/`
to the Cloudflare Pages project `joonjob`. Requires repo secrets
`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` (already set on the repo).

## Animations (no motion library — deliberate)

All motion is CSS transitions + one tiny vanilla IntersectionObserver in
`BaseLayout` (fade/slide-in for `.reveal` elements; add the class to any
section/card, optionally with `--reveal-delay` for stagger). Card hover
lift, button press feedback, mobile-menu slide, language/filter transitions
are all in `src/styles/global.css` / `Header.astro`. No animation package
was added: framer-motion / GSAP / Motion One would need a JS framework on
public pages (against the zero-framework rule) and cost bundle + hydration
for effects CSS already does. `prefers-reduced-motion` disables all of it
(global.css), smooth scroll only applies under `no-preference`, and
`.reveal` content stays visible with JS disabled (hidden only under
`html.js`).

## pnpm build scripts

`esbuild`, `sharp` and `workerd` need their install scripts to run.
`pnpm-workspace.yaml` (`allowBuilds`) is the permission pnpm 11/12 reads;
`package.json` keeps `pnpm.onlyBuiltDependencies` for pnpm 10 (the version
the deploy workflow pins). Keep the two lists in sync.

## i18n notes for page authors

- `BaseLayout` takes `locale` (URL locale) and optional `contentLocale`.
  On fallback pages (untranslated `/hi/` or `/as/` URL served with English
  content via `fallbackType: 'rewrite'`), pass `contentLocale="en"` and
  `noindex` — otherwise `<html lang>` would lie about the content language.
- **Sitemap / hreflang (verified by building):** `@astrojs/sitemap` only
  lists pages that are real routes. A translated page must exist as a real
  `/hi/...` and `/as/...` route (locale folders or `getStaticPaths` per
  locale) for it to appear in the sitemap with `xhtml:link` alternates.
  Fallback-rendered pages (English content at a `/hi/` or `/as/` URL) are
  NOT in the sitemap — that is correct, because they are `noindex`
  duplicates. Do not try to force them in with `customPages`.
- `<main>` carries `data-pagefind-body`, so the search index covers page
  content only, not header/nav/footer chrome.

## Keystatic Cloud

`keystatic.config.ts` (delivered by another track) carries the project key:
**`kumbuild/joonjob`** (Primary URL https://joonjob.pages.dev). Note: the
project currently lives inside the Kumbuild team, not a separate JoonJob
team — before inviting the client, check whether it can be moved to its own
team or must be recreated (per-customer-team rule). Nothing in this scaffold
hard-codes a project key.

## Still to add (not part of this scaffold)

- `public/og.png` — a real 1200×630 OG image. `BaseLayout` already points
  `og:image` / `twitter:image` at `/og.png`; until the file exists, social
  previews will show a broken image. Replace the placeholder, don't remove
  the meta tags.
- Real social profile URLs — footer's social links are `"#"` placeholders
  (Keystatic site settings will replace them).
- `src/components/Seo.astro` (JSON-LD) and `keystatic.config.ts` — delivered
  by other tracks; `BaseLayout` already imports `Seo` and `astro.config.mjs`
  already calls `keystatic()`, so a standalone build of this track alone
  fails until those two files land. That is expected — see the track report.
