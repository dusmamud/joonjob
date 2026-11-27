/**
 * Trilingual UI strings for labels that have NO key in Track A's i18n
 * dictionaries (src/i18n/*.json) yet.
 *
 * Rule: use `t(locale, ...)` from src/i18n for every key that exists there
 * (home.*, nav.*, post.*, search.*, site.*, footer.*, common.*). Only the
 * strings below live here — they are the exact set Track A has not defined.
 * If Track A later adds these keys to the dictionaries, delete the matching
 * entry here and switch the call site to t().
 *
 * Every value was written as a full sentence in its own locale (no
 * interpolation), so no dictionary change is needed to render correctly.
 */
import type { Locale } from './dates';

type UiKey =
  | 'postName'
  | 'published'
  | 'breadcrumbs'
  | 'faqs'
  | 'shareOnWhatsApp'
  | 'translationNotice'
  | 'noPostsFound'
  | 'aboutJoonJob'
  | 'pagination'
  | 'previous'
  | 'next'
  | 'page'
  | 'submissionFee'
  | 'submitViaWhatsApp'
  | 'submitViaEmail';

const STRINGS: Record<UiKey, Record<Locale, string>> = {
  postName: {
    en: 'Post Name',
    hi: 'पोस्ट का नाम',
    as: 'পোষ্টৰ নাম',
  },
  published: {
    en: 'Published',
    hi: 'प्रकाशित',
    as: 'প্ৰকাশিত',
  },
  breadcrumbs: {
    en: 'Breadcrumbs',
    hi: 'ब्रेडक्रंब',
    as: 'ব্ৰেডক্ৰাম্ব',
  },
  faqs: {
    en: 'Frequently Asked Questions',
    hi: 'अक्सर पूछे जाने वाले प्रश्न',
    as: 'সঘনাই সোধা প্ৰশ্ন',
  },
  shareOnWhatsApp: {
    en: 'Share on WhatsApp',
    hi: 'WhatsApp पर शेयर करें',
    as: 'WhatsApp ত শ্বেয়াৰ কৰক',
  },
  // Shown on hi/as pages when the English post is displayed because no
  // translation exists yet. Written in the page's own locale.
  translationNotice: {
    en: 'This post is available in English.',
    hi: 'यह पोस्ट अभी अंग्रेज़ी में उपलब्ध है — हिंदी अनुवाद जल्द आ रहा है।',
    as: 'এই পোষ্টটো এতিয়া ইংৰাজীত উপলব্ধ — অসমীয়া অনুবাদ সোনকালে আহিব।',
  },
  noPostsFound: {
    en: 'No posts found yet.',
    hi: 'अभी कोई पोस्ट नहीं मिली।',
    as: 'এতিয়ালৈকে কোনো পোষ্ট পোৱা নগ’ল।',
  },
  aboutJoonJob: {
    en: 'About JoonJob',
    hi: 'JoonJob के बारे में',
    as: 'JoonJob ৰ বিষয়ে',
  },
  pagination: {
    en: 'Pagination',
    hi: 'पेजिनेशन',
    as: 'পৃষ্ঠা-সংখ্যা',
  },
  previous: {
    en: 'Previous',
    hi: 'पिछला',
    as: 'আগৰ',
  },
  next: {
    en: 'Next',
    hi: 'अगला',
    as: 'পৰৱৰ্তী',
  },
  page: {
    en: 'Page',
    hi: 'पेज',
    as: 'পৃষ্ঠা',
  },
  submissionFee: {
    en: 'Submission Fee',
    hi: 'सबमिशन शुल्क',
    as: 'জমা মাচুল',
  },
  submitViaWhatsApp: {
    en: 'Submit via WhatsApp',
    hi: 'WhatsApp से सबमिट करें',
    as: 'WhatsApp ৰে জমা দিয়ক',
  },
  submitViaEmail: {
    en: 'Submit via Email',
    hi: 'ईमेल से सबमिट करें',
    as: 'ইমেইলেৰে জমা দিয়ক',
  },
};

export function ui(locale: Locale, key: UiKey): string {
  return STRINGS[key][locale];
}
