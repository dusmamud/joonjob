// jsonld.ts — Track D
// Plain-object JSON-LD builders for JoonJob (https://joonjob.pages.dev).
// Every builder is defensive: optional fields are skipped when absent,
// never emitted as null/undefined/empty strings. Callers pass the
// already-localised page URL; builders never guess a locale prefix.

export const SITE_URL = 'https://joonjob.pages.dev';
export const SITE_NAME = 'JoonJob';

export type Locale = 'en' | 'hi' | 'as';

/** Minimal shape a post must satisfy for the builders below.
 *  Matches the Track B/C post contract: qualification?, department?,
 *  location (default 'Assam'), lastDate?, category, publishedAt,
 *  locale, slug. Extra fields are ignored. */
export interface JoonJobPost {
  title: string;
  slug: string;
  excerpt?: string | null;
  organization?: string | null;
  department?: string | null;
  qualification?: string | null;
  location?: string | null;
  category: string;
  publishedAt: string | Date;
  lastDate?: string | Date | null;
  examDate?: string | Date | null;
  locale?: Locale | string;
  cover?: string | null;
}

function toISO(value: string | Date | null | undefined): string | undefined {
  if (!value) return undefined;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return undefined;
  return d.toISOString();
}

function toDateOnly(value: string | Date | null | undefined): string | undefined {
  const iso = toISO(value);
  return iso ? iso.slice(0, 10) : undefined;
}

function clean<T extends Record<string, unknown>>(obj: T): T {
  // Drop undefined / null / '' values one level deep.
  for (const key of Object.keys(obj)) {
    const v = obj[key];
    if (v === undefined || v === null || v === '') delete obj[key];
  }
  return obj;
}

export function organizationJsonLd() {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/logo.png`,
    // TODO (client): add real social profile URLs as `sameAs: [...]` once known.
  });
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    inLanguage: ['en', 'hi', 'as'],
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/search/?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function blogPostingJsonLd(post: JoonJobPost, _locale: Locale | string, url: string) {
  const datePublished = toISO(post.publishedAt);
  return clean({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt ?? undefined,
    url,
    datePublished,
    dateModified: datePublished,
    inLanguage: post.locale ?? 'en',
    articleSection: post.category,
    author: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_URL}/` },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` },
    },
    image: post.cover ?? undefined,
  });
}

export function jobPostingJsonLd(post: JoonJobPost, _locale: Locale | string, url: string) {
  const datePosted = toDateOnly(post.publishedAt);
  const validThrough = toDateOnly(post.lastDate);
  return clean({
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: post.title,
    description: post.excerpt ?? post.title,
    url,
    datePosted,
    validThrough,
    employmentType: 'FULL_TIME',
    hiringOrganization: {
      '@type': 'Organization',
      name: post.organization?.trim() || SITE_NAME,
      sameAs: `${SITE_URL}/`,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: post.location?.trim() || 'Assam',
        addressRegion: 'Assam',
        addressCountry: 'IN',
      },
    },
    // qualifications / educationRequirements only when the post has one.
    ...(post.qualification
      ? { educationRequirements: post.qualification.trim() }
      : {}),
  });
}

export interface BreadcrumbItem {
  name: string;
  url?: string | null; // Last crumb (current page) may omit url.
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  const list = (items ?? [])
    .filter((i) => i && i.name)
    .map((item, idx) => {
      const entry: Record<string, unknown> = {
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
      };
      if (item.url) entry.item = item.url;
      return entry;
    });
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: list,
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function faqJsonLd(faqs: FaqItem[]) {
  const mainEntity = (faqs ?? [])
    .filter((f) => f && f.question && f.answer)
    .map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    }));
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity,
  };
}
