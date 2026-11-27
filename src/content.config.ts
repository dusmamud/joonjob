// JoonJob — Astro content collections.
// Mirrors the Keystatic schema in keystatic.config.ts so Astro can list and
// render the same files. Keep the two files in sync: a field renamed in one
// and not the other breaks the build (by design — fail fast, not silently).
//
// ── Slug ───────────────────────────────────────────────────────────────────
// NOTE: Keystatic does NOT write a `slug` value into frontmatter — the slug
// lives in the filename (this is visible in the proven demo blog
// ~/workspace/projects/astro-keystatic-blog: its .mdoc frontmatter has
// `title` only; the slug is the file name). So `slug` is OPTIONAL here.
// Pages/templates must derive the URL slug from the entry id, NOT from
// frontmatter:
//   const slug = post.id.split('/').pop();        // '2026/my-post' -> 'my-post'
//   // translations live at 2026/hi/<slug> and 2026/as/<slug>, so the same
//   // expression still yields the identical slug in every language.
// If a future Keystatic version ever does write `slug` into frontmatter,
// the optional field below will simply pick it up.
//
// ── Year folders ───────────────────────────────────────────────────────────
// Posts are stored as src/content/posts/<year>/<slug>.mdoc (translations as
// <year>/hi/<slug>.mdoc and <year>/as/<slug>.mdoc). The glob pattern below
// reads all of them, whatever the year. Keystatic writes them there via its
// `**` path wildcard — see keystatic.config.ts header comment.
//
// ── Cover image ────────────────────────────────────────────────────────────
// `cover` uses Astro's image() helper. This is the documented Keystatic
// recipe (https://keystatic.com/docs/recipes/astro-images): fields.image
// stores '@assets/images/posts/<file>' (with a `@assets/*` path alias in
// tsconfig.json — Track A to add) and Astro resolves it to image metadata
// for the <Image /> component (automatic WebP + resize). Verified against
// the official recipe on 2026-11-27 — no fallback to z.string() needed.
// If a post has no cover, the field is simply absent (optional).

import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// The 13 categories — keep in sync with `categoryOptions` in
// keystatic.config.ts.
const categoryEnum = z.enum([
  'job',
  'admit-card',
  'results',
  'admission',
  'entrance-exam',
  'scholarship',
  'scheme',
  'syllabus',
  'question-paper',
  'exam-date',
  'competitive-exam',
  'private-job',
  'miscellaneous',
]);

const posts = defineCollection({
  loader: glob({ pattern: '**/*.mdoc', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // See "Slug" note above: Keystatic stores the slug in the filename,
      // not in frontmatter. Derive it from the entry id in templates.
      slug: z.string().optional(),
      category: categoryEnum,
      postType: z.enum(['job', 'admit-card', 'result', 'admission', 'general']),
      excerpt: z.string().optional(),
      publishedAt: z.coerce.date(),
      lastDate: z.coerce.date().optional(),
      examDate: z.coerce.date().optional(),
      featured: z.boolean().default(false),
      status: z.enum(['published', 'draft']).default('published'),
      locale: z.enum(['en', 'hi', 'as']),
      qualification: z.string().optional(),
      department: z.string().optional(),
      location: z.string().default('Assam'),
      vacancies: z.string().optional(),
      organization: z.string().optional(),
      applyMode: z.enum(['Online', 'Offline', 'Both']).optional(),
      // Keystatic stores '@assets/images/posts/<file>'; the image() helper
      // resolves it to Astro image metadata (see header comment).
      cover: image().optional(),
      importantLinks: z
        .array(
          z.object({
            label: z.string(),
            url: z.string(),
            note: z.string().optional(),
          }),
        )
        .optional()
        .default([]),
      faqs: z
        .array(
          z.object({
            question: z.string(),
            answer: z.string(),
          }),
        )
        .optional()
        .default([]),
    }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.mdoc', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    // Same slug note as posts: derive from entry id (filename) in templates.
    slug: z.string().optional(),
  }),
});

export const collections = { posts, pages };
