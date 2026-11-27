# Noto Sans Bengali — /as/ pages only (Track D, updated at integration)

Verified 2026-11-27 via web check (Google Fonts specimen
`fonts.google.com/specimen/Noto+Sans+Bengali`, plus CDNFonts / W3Schools
usage): the family name is exactly **`Noto Sans Bengali`** — use it
verbatim in `font-family`.

**Self-hosted, not Google Fonts.** The font comes from the
`@fontsource/noto-sans-bengali` package (weights 400/600/700) via
`src/components/AsFonts.astro`, rendered by BaseLayout only when
`locale === 'as'`. Why: no third-party request (faster, private), and
it works on any network — the Google Fonts CDN is unreachable from
some proxied networks (seen live on the build VM:
`ERR_TUNNEL_CONNECTION_FAILED`), which also spams console errors.
English/Hindi pages never download the font.

## CSS usage (on /as/ pages)

```css
html[lang="as"] body {
  font-family: 'Noto Sans Bengali', 'Noto Sans Bengali UI', system-ui, sans-serif;
}
```

Notes:
- `font-display: swap` is baked into the @fontsource CSS — no invisible text while the font loads.
- Do NOT load this font on `/` or `/hi/` pages.
