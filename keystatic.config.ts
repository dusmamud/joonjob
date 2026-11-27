// JoonJob — Keystatic CMS configuration
// Stack: Astro + Keystatic (Cloud mode). The admin UI runs on Keystatic Cloud;
// local files in src/content/ are only the build input (what the site renders).
//
// ── Cloud project ──────────────────────────────────────────────────────────
// Keystatic Cloud project: 'kumbuild/joonjob' (team Kumbuild).
// NOTE: the project sits inside the Kumbuild team, not a separate JoonJob
// team — that does not affect build/deploy; the coordinator handles any
// team question later. Primary URL: https://joonjob.pages.dev.
// Local tip: to try the admin UI without Cloud, temporarily change
// `kind: 'cloud'` to `kind: 'local'` and remove the `cloud` block.
//
// ── Year folders ───────────────────────────────────────────────────────────
// Posts live under src/content/posts/<year>/<slug>.mdoc from day one, so no
// single folder ever grows past a few thousand files (see blueprint §12).
// Keystatic supports this with the `**` path wildcard — the slug may contain
// `/` characters, so a slug like `2026/my-post` is stored at
// `src/content/posts/2026/my-post.mdoc`.
// Source: Keystatic docs, "Path wildcard"
// (https://keystatic.com/docs/path-wildcard — "Nested slug example",
// `path: 'content/posts/**'`, slugs like `en/post-1` / `fr/post-1`).
// Consequence for editors: when creating a post in the admin, the slug must
// start with the year, e.g. `2026/my-post`. The slug field auto-generates
// from the title, so the editor adds the `YYYY/` prefix by hand.
// Translations use a locale segment under the year so the URL slug stays
// identical in every language (blueprint §11): `2026/hi/my-post` and
// `2026/as/my-post`. Astro derives the URL slug from the filename with
// `id.split('/').pop()` — see src/content.config.ts.
//
// ── Images ─────────────────────────────────────────────────────────────────
// Cover images are stored in the repo under src/assets/images/posts/ so
// Astro's <Image /> can optimise them (WebP + resize). This follows
// Keystatic's official Astro-images recipe:
// https://keystatic.com/docs/recipes/astro-images
// (directory 'src/assets/images/posts', publicPath '@assets/images/posts/',
// with a `@assets/*` path alias in tsconfig.json — Track A to add).
// NEVER paste a direct URL to somebody else's image (hotlinking) — see
// blueprint §12. When volume grows, move to Cloudflare R2 / Keystatic
// Cloud Images Pro; the `fields.image` config does not change for that.
//
// ── Rule ───────────────────────────────────────────────────────────────────
// Every field the client should control lives here — no hardcoded contact
// details, fees, or AdSense IDs in components. Those live in the
// `siteSettings` singleton below.

import { config, fields, collection, singleton } from '@keystatic/core';

// The 13 categories (blueprint §2 / pages-inventory.md §5). Keep in sync with
// the `category` enum in src/content.config.ts.
const categoryOptions = [
  { label: 'Job', value: 'job' },
  { label: 'Admit Card', value: 'admit-card' },
  { label: 'Results', value: 'results' },
  { label: 'Admission', value: 'admission' },
  { label: 'Entrance Exam', value: 'entrance-exam' },
  { label: 'Scholarship', value: 'scholarship' },
  { label: 'Scheme', value: 'scheme' },
  { label: 'Syllabus', value: 'syllabus' },
  { label: 'Question Paper', value: 'question-paper' },
  { label: 'Exam Date', value: 'exam-date' },
  { label: 'Competitive Exam', value: 'competitive-exam' },
  { label: 'Private Job', value: 'private-job' },
  { label: 'Miscellaneous', value: 'miscellaneous' },
] as const;

const postTypeOptions = [
  { label: 'Job', value: 'job' },
  { label: 'Admit Card', value: 'admit-card' },
  { label: 'Result', value: 'result' },
  { label: 'Admission', value: 'admission' },
  { label: 'General', value: 'general' },
] as const;

const localeOptions = [
  { label: 'English', value: 'en' },
  { label: 'Hindi', value: 'hi' },
  { label: 'Assamese', value: 'as' },
] as const;

const coverImage = () =>
  fields.image({
    label: 'Cover image',
    description:
      '16:9 thumbnail for listing cards. Upload here — do not paste an external image URL.',
    directory: 'src/assets/images/posts',
    publicPath: '@assets/images/posts/',
  });

export default config({
  storage: {
    kind: 'cloud',
  },
  cloud: {
    // Keystatic Cloud project 'kumbuild/joonjob' (team Kumbuild).
    // Primary URL: https://joonjob.pages.dev
    project: 'kumbuild/joonjob',
  },
  collections: {
    posts: collection({
      label: 'Posts',
      slugField: 'title',
      // `**` = nested slug: the slug may contain `/`, so `2026/my-post`
      // is stored at src/content/posts/2026/my-post.mdoc.
      // Docs: https://keystatic.com/docs/path-wildcard
      path: 'src/content/posts/**',
      format: { contentField: 'body' },
      entryLayout: 'content',
      columns: ['title', 'category', 'locale', 'publishedAt', 'status'],
      schema: {
        title: fields.slug({
          name: {
            label: 'Title',
            description:
              'Post title. The slug is generated from it — remember to prefix the slug with the year, e.g. 2026/my-post (and 2026/hi/my-post for a Hindi translation).',
          },
        }),
        category: fields.select({
          label: 'Category',
          description: 'One of the 13 site categories. Drives /category/<slug>/ listings.',
          options: [...categoryOptions],
          defaultValue: 'job',
        }),
        postType: fields.select({
          label: 'Post type',
          description:
            'Detail-page template: job / admit-card / result / admission / general. Usually matches the category, but e.g. an Entrance Exam post is type "general".',
          options: [...postTypeOptions],
          defaultValue: 'job',
        }),
        excerpt: fields.text({
          label: 'Excerpt',
          description: '1–2 lines shown on listing cards and in search results.',
          multiline: true,
        }),
        publishedAt: fields.date({
          label: 'Published date',
          description: 'Sort order for Latest Updates and category listings (newest first).',
          validation: { isRequired: true },
        }),
        lastDate: fields.date({
          label: 'Last date to apply',
          description:
            'Optional. Powers the "last date near / expired" deadline badge. Leave empty for admit cards, results and posts with no deadline.',
        }),
        examDate: fields.date({
          label: 'Exam date',
          description: 'Optional. Mainly for admit-card and result posts.',
        }),
        featured: fields.checkbox({
          label: 'Featured',
          description: 'Show in the homepage Latest Updates section.',
          defaultValue: false,
        }),
        status: fields.select({
          label: 'Status',
          description: 'Drafts are not published on the site.',
          options: [
            { label: 'Published', value: 'published' },
            { label: 'Draft', value: 'draft' },
          ],
          defaultValue: 'published',
        }),
        locale: fields.select({
          label: 'Language',
          description:
            'English is the default (no URL prefix). Hindi and Assamese translations share the SAME slug as the English post, with a locale segment in the file path (2026/hi/<slug>). Untranslated posts fall back to English.',
          options: [...localeOptions],
          defaultValue: 'en',
        }),
        qualification: fields.text({
          label: 'Qualification',
          description: 'e.g. "10th Pass, Diploma, Graduate". Shown in the summary table.',
        }),
        department: fields.text({
          label: 'Department',
          description: 'e.g. "Education Department, Government of Assam".',
        }),
        location: fields.text({
          label: 'Location',
          defaultValue: 'Assam',
        }),
        vacancies: fields.text({
          label: 'Vacancies',
          description: 'e.g. "120 Posts". Keep as text so ranges like "120+" work.',
        }),
        organization: fields.text({
          label: 'Organization',
          description: 'The recruiting body, e.g. "Demo Department, Government of Assam".',
        }),
        applyMode: fields.select({
          label: 'Apply mode',
          description:
            'Keystatic select fields need a defaultValue (docs: "Select field"); Online is the usual case. Templates treat it as optional — admit-card / result posts simply leave it as Online or ignore it.',
          options: [
            { label: 'Online', value: 'Online' },
            { label: 'Offline', value: 'Offline' },
            { label: 'Both', value: 'Both' },
          ],
          defaultValue: 'Online',
        }),
        cover: coverImage(),
        importantLinks: fields.array(
          // NOTE: fields.array takes a SINGLE field as its first argument —
          // for a multi-field item that must be fields.object({...}).
          // (Keystatic docs, "Array field": "You can only pass a single
          // field to the array field — but this field can be an object field
          // to create complex structures.")
          fields.object({
            label: fields.text({ label: 'Label', validation: { isRequired: true } }),
            url: fields.text({ label: 'URL', validation: { isRequired: true } }),
            note: fields.text({ label: 'Note (optional)' }),
          }),
          {
            label: 'Important links',
            description:
              'Application form, notification PDF, official website, WhatsApp channel… Only link to official sources.',
            itemLabel: (props) => props.fields.label.value,
          },
        ),
        faqs: fields.array(
          fields.object({
            question: fields.text({ label: 'Question', validation: { isRequired: true } }),
            answer: fields.text({
              label: 'Answer',
              multiline: true,
              validation: { isRequired: true },
            }),
          }),
          {
            label: 'FAQs',
            description: 'Shown as an FAQ block (with FAQ schema) on the detail page.',
            itemLabel: (props) => props.fields.question.value,
          },
        ),
        body: fields.markdoc({
          label: 'Body',
          description:
            'Details, vacancy / qualification / fee / exam-pattern tables, how-to-apply steps, important dates. Markdoc tables are supported.',
          options: {
            image: {
              directory: 'src/assets/images/posts',
              publicPath: '@assets/images/posts/',
            },
          },
        }),
      },
    }),

    pages: collection({
      label: 'Pages',
      slugField: 'title',
      path: 'src/content/pages/*',
      format: { contentField: 'body' },
      entryLayout: 'content',
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        body: fields.markdoc({ label: 'Body' }),
      },
    }),
  },

  singletons: {
    siteSettings: singleton({
      label: 'Site Settings',
      // No trailing slash → stored as a single file: src/content/site-settings.yaml
      path: 'src/content/site-settings',
      schema: {
        siteName: fields.text({ label: 'Site name', defaultValue: 'JoonJob' }),
        tagline: fields.text({
          label: 'Tagline',
          defaultValue: 'Assam Jobs, Admit Cards, Results & More',
        }),
        // PLACEHOLDER — replace with the client's real WhatsApp number
        // (E.164, e.g. 919XXXXXXXXX) before launch.
        whatsappNumber: fields.text({
          label: 'WhatsApp number',
          description:
            'PLACEHOLDER — replace with the real number before launch. Used for the Submit Job CTA and WhatsApp share links.',
          defaultValue: '910000000000',
        }),
        // PLACEHOLDER — replace with the client's real contact email.
        email: fields.text({
          label: 'Contact email',
          description: 'PLACEHOLDER — replace with the real email before launch.',
          defaultValue: 'contact@example.com',
        }),
        facebookUrl: fields.text({ label: 'Facebook URL', defaultValue: '#' }),
        youtubeUrl: fields.text({ label: 'YouTube URL', defaultValue: '#' }),
        telegramUrl: fields.text({ label: 'Telegram URL', defaultValue: '#' }),
        whatsappChannelUrl: fields.text({ label: 'WhatsApp channel URL', defaultValue: '#' }),
        paidSubmissionFee: fields.text({
          label: 'Paid job-submission fee',
          description: 'Shown on the Submit Job page. Keep the ₹ format.',
          defaultValue: '₹1,000',
        }),
        adsenseClientId: fields.text({
          label: 'Google AdSense client ID',
          description:
            'Leave empty until the client has their OWN AdSense account. Never paste another site’s ID.',
        }),
        adsenseHeaderSlot: fields.text({
          label: 'AdSense header slot ID',
          description: 'Leave empty until AdSense is approved.',
        }),
        adsenseInArticleSlot: fields.text({
          label: 'AdSense in-article slot ID',
          description: 'Leave empty until AdSense is approved.',
        }),
        footerAbout: fields.text({
          label: 'Footer About text',
          description: 'Short site intro shown in the footer.',
          multiline: true,
          defaultValue:
            'JoonJob is an Assam jobs portal — job notifications, admit cards, results, admissions, scholarships and schemes, in English, Hindi and Assamese.',
        }),
      },
    }),
  },
});
