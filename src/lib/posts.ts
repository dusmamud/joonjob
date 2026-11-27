/**
 * Shared post/category helpers for JoonJob pages.
 *
 * Contracts (from Track B — content collections):
 * - `posts`: title, slug (via entry id), category (13-value enum), postType,
 *   excerpt, publishedAt (Date), lastDate (Date?), examDate (Date?),
 *   featured (bool), status, locale ('en' | 'hi' | 'as'), qualification?,
 *   department?, location (default 'Assam'), vacancies?, organization?,
 *   applyMode?, cover (Astro image, optional),
 *   importantLinks [{ label, url, note? }], faqs [{ question, answer }],
 *   body (markdoc).
 * - With year folders the entry id is like '2026/my-slug' — the slug is the
 *   last segment of the id.
 * - `pages`: title, body (markdoc). Slugs: about, contact, privacy-policy,
 *   disclaimer, submit-job.
 *
 * Only status === 'published' posts are ever listed or rendered.
 */

import { getCollection, type CollectionEntry } from 'astro:content';
import { getRelativeLocaleUrl } from 'astro:i18n';
import type { Locale } from './dates';

export type Post = CollectionEntry<'posts'>;
export type StaticPageEntry = CollectionEntry<'pages'>;

export const SITE_URL = 'https://joonjob.pages.dev';
export const POSTS_PER_PAGE = 12;

/** Image URL for a cover, whether Track B types it as an Astro image object or a plain path string. */
export function coverSrc(cover: unknown): string | undefined {
  if (!cover) return undefined;
  if (typeof cover === 'string') return cover;
  if (typeof cover === 'object' && 'src' in cover) {
    const src = (cover as { src: unknown }).src;
    return typeof src === 'string' ? src : undefined;
  }
  return undefined;
}
export function getSlug(entry: { id: string }): string {
  return entry.id.split('/').pop() ?? entry.id;
}

function isPublished(post: Post): boolean {
  return post.data.status === 'published';
}

function byPublishedDesc(a: Post, b: Post): number {
  return b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf();
}

/** All published posts in one locale, newest first. */
export async function getPublishedPosts(locale: Locale): Promise<Post[]> {
  const posts = await getCollection(
    'posts',
    (p) => isPublished(p) && p.data.locale === locale,
  );
  return posts.sort(byPublishedDesc);
}

/** Published posts in one locale + category, newest first. */
export async function getPublishedPostsByCategory(
  locale: Locale,
  category: string,
): Promise<Post[]> {
  const posts = await getPublishedPosts(locale);
  return posts.filter((p) => p.data.category === category);
}

export interface PostLookup {
  /** The post to render (locale version, or the English version as fallback). */
  post: Post;
  /** True when no translation exists in the requested locale and the English post is shown. */
  isFallback: boolean;
}

/**
 * Find a published post by slug in the requested locale.
 * Falls back to the published English post when the translation is missing.
 * Returns null when the slug has no published post in either locale.
 */
export async function getPostBySlug(slug: string, locale: Locale): Promise<PostLookup | null> {
  const all = await getCollection('posts', (p) => isPublished(p) && getSlug(p) === slug);
  const local = all.find((p) => p.data.locale === locale);
  if (local) return { post: local, isFallback: false };
  const english = all.find((p) => p.data.locale === 'en');
  if (english) return { post: english, isFallback: true };
  return null;
}

/** Locales in which a published translation of this slug actually exists. */
export async function getAvailableLocales(slug: string): Promise<Locale[]> {
  const locales: Locale[] = ['en', 'hi', 'as'];
  const found: Locale[] = [];
  for (const locale of locales) {
    const posts = await getCollection(
      'posts',
      (p) => isPublished(p) && p.data.locale === locale && getSlug(p) === slug,
    );
    if (posts.length > 0) found.push(locale);
  }
  return found;
}

/** Every slug that has a published post in the locale OR in English (fallback set). */
export async function getSlugsForLocale(locale: Locale): Promise<string[]> {
  const posts = await getCollection(
    'posts',
    (p) => isPublished(p) && (p.data.locale === locale || p.data.locale === 'en'),
  );
  return [...new Set(posts.map((p) => getSlug(p)))];
}

/**
 * Related posts: same category, same locale first, topped up with English
 * posts of the same category when the locale has too few. Excludes self.
 */
export async function getRelatedPosts(post: Post, locale: Locale, max = 6): Promise<Post[]> {
  const slug = getSlug(post);
  const sameLocale = (await getPublishedPosts(locale)).filter(
    (p) => p.data.category === post.data.category && getSlug(p) !== slug,
  );
  if (sameLocale.length >= max) return sameLocale.slice(0, max);
  const seen = new Set(sameLocale.map((p) => getSlug(p)));
  const english = (await getPublishedPosts('en')).filter(
    (p) =>
      p.data.category === post.data.category &&
      getSlug(p) !== slug &&
      !seen.has(getSlug(p)),
  );
  return [...sameLocale, ...english].slice(0, max);
}

/**
 * Locale of a `pages` entry: the `locale` field when present, otherwise a
 * leading `en|hi|as` folder in the entry id ('hi/about'), otherwise
 * undefined (treated as English — the `pages` contract only lists title +
 * body, so a locale field may not exist at all).
 */
function pageLocale(p: StaticPageEntry): Locale | undefined {
  const d = p.data as { locale?: string };
  if (d.locale === 'en' || d.locale === 'hi' || d.locale === 'as') return d.locale;
  const first = p.id.split('/')[0];
  if (first === 'en' || first === 'hi' || first === 'as') return first;
  return undefined;
}

/** Static `pages` entry by slug, with English fallback (same pattern as posts). */
export async function getStaticPage(
  slug: string,
  locale: Locale,
): Promise<{ page: StaticPageEntry; isFallback: boolean } | null> {
  const all = await getCollection('pages', (p) => getSlug(p) === slug);
  const local = all.find((p) => (pageLocale(p) ?? 'en') === locale);
  if (local) return { page: local, isFallback: false };
  const english = all.find((p) => (pageLocale(p) ?? 'en') === 'en') ?? all[0];
  if (english) return { page: english, isFallback: true };
  return null;
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export const CATEGORY_SLUGS = [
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
] as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export function isCategorySlug(value: string): value is CategorySlug {
  return (CATEGORY_SLUGS as readonly string[]).includes(value);
}

export const CATEGORY_LABELS: Record<CategorySlug, Record<Locale, string>> = {
  job: { en: 'Job', hi: 'नौकरी', as: 'চাকৰি' },
  'admit-card': { en: 'Admit Card', hi: 'एडमिट कार्ड', as: 'এডমিট কাৰ্ড' },
  results: { en: 'Results', hi: 'परिणाम', as: 'ফলাফল' },
  admission: { en: 'Admission', hi: 'प्रवेश', as: 'নামভৰ্তি' },
  'entrance-exam': { en: 'Entrance Exam', hi: 'प्रवेश परीक्षा', as: 'প্ৰৱেশ পৰীক্ষা' },
  scholarship: { en: 'Scholarship', hi: 'छात्रवृत्ति', as: 'বৃত্তি' },
  scheme: { en: 'Scheme', hi: 'योजना', as: 'আঁচনি' },
  syllabus: { en: 'Syllabus', hi: 'पाठ्यक्रम', as: 'পাঠ্যক্ৰম' },
  'question-paper': { en: 'Question Paper', hi: 'प्रश्न पत्र', as: 'প্ৰশ্নকাকত' },
  'exam-date': { en: 'Exam Date', hi: 'परीक्षा तिथि', as: 'পৰীক্ষাৰ তাৰিখ' },
  'competitive-exam': { en: 'Competitive Exam', hi: 'प्रतियोगी परीक्षा', as: 'প্ৰতিযোগিতামূলক পৰীক্ষা' },
  'private-job': { en: 'Private Job', hi: 'प्राइवेट नौकरी', as: 'ব্যক্তিগত খণ্ডৰ চাকৰি' },
  miscellaneous: { en: 'Miscellaneous', hi: 'विविध', as: 'বিবিধ' },
};

export function getCategoryLabel(slug: string, locale: Locale): string {
  if (isCategorySlug(slug)) return CATEGORY_LABELS[slug][locale];
  return slug;
}

// ---------------------------------------------------------------------------
// hreflang alternates + Track D Filters input
// ---------------------------------------------------------------------------

/**
 * Build the `alternates` array BaseLayout expects: `{ locale, href }`
 * (absolute URLs, self included). BaseLayout adds `x-default` itself from
 * the English alternate, so callers must NOT add one.
 *
 * Best practice (Google's localized-versions guide, verified 2026-11-27):
 * every version lists itself + all other real versions, reciprocally, and
 * only locales where a published translation actually exists. Fallback
 * (noindex) pages must pass an EMPTY array — an alternate that points at
 * (or from) a noindex page breaks reciprocity and is ignored.
 */
/**
 * hreflang alternates for a category listing page. A category page is a real
 * translated route in every locale (translated label + UI), even when it
 * lists zero posts — so ALL THREE locales are always listed, unlike post
 * pages where only locales with an actual translation are listed. The page
 * number is part of the URL: page 2 in Hindi points at
 * /hi/category/<slug>/page/2/.
 */
export function categoryAlternates(
  category: string,
  page = 1,
): Array<{ locale: Locale; href: string }> {
  const pathFor = (locale: Locale) => {
    const base =
      page <= 1
        ? `/category/${category}/`
        : `/category/${category}/page/${page}/`;
    return getRelativeLocaleUrl(locale, base);
  };
  return buildAlternates(pathFor, ['en', 'hi', 'as']);
}

export function buildAlternates(
  pathFor: (locale: Locale) => string,
  available: Locale[],
): Array<{ locale: Locale; href: string }> {
  return available.map((locale) => ({
    locale,
    href: new URL(pathFor(locale), SITE_URL).href,
  }));
}

/**
 * Minimal post shape Track D's Filters component expects (its JoonJobPost
 * type). Structurally identical, so this is assignable to it.
 */
export interface FilterPost {
  title: string;
  slug: string;
  excerpt?: string;
  organization?: string;
  department?: string;
  qualification?: string;
  location?: string;
  category: string;
  publishedAt: Date;
  lastDate?: Date;
  examDate?: Date;
  locale?: Locale;
  cover?: string | null;
}

export function toFilterPost(post: Post): FilterPost {
  const d = post.data;
  return {
    title: d.title,
    slug: getSlug(post),
    excerpt: d.excerpt ?? undefined,
    organization: d.organization ?? undefined,
    department: d.department ?? undefined,
    qualification: d.qualification ?? undefined,
    location: d.location ?? undefined,
    category: d.category,
    publishedAt: d.publishedAt,
    lastDate: d.lastDate ?? undefined,
    examDate: d.examDate ?? undefined,
    locale: d.locale,
    cover: coverSrc(d.cover) ?? null,
  };
}
