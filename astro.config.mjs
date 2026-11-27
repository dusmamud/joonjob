// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import sitemap from '@astrojs/sitemap';
import keystatic from '@keystatic/astro';
import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  site: 'https://joonjob.pages.dev',
  i18n: {
    locales: ['en', 'hi', 'as'],
    defaultLocale: 'en',
    routing: {
      prefixDefaultLocale: false,
      fallbackType: 'rewrite',
    },
    // Untranslated hi/as pages fall back to the English version (rewritten,
    // not redirected). Such fallback pages should be served noindex.
    fallback: { hi: 'en', as: 'en' },
  },
  integrations: [
    react(),
    markdoc(),
    // Requires keystatic.config.ts (delivered by another track).
    keystatic(),
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: { en: 'en-IN', hi: 'hi-IN', as: 'as-IN' },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  // The Cloudflare adapter is needed because the Keystatic admin UI
  // (/keystatic) runs server-side. Public pages stay fully static.
  adapter: cloudflare(),
});
