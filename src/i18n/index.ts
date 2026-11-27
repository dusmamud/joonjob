import en from './en.json';
import hi from './hi.json';
import as from './as.json';

export type Locale = 'en' | 'hi' | 'as';

export const locales: Locale[] = ['en', 'hi', 'as'];
export const defaultLocale: Locale = 'en';

const dictionaries: Record<Locale, typeof en> = { en, hi, as };

function lookup(dict: unknown, key: string): string | undefined {
  let node: unknown = dict;
  for (const part of key.split('.')) {
    if (node && typeof node === 'object' && part in node) {
      node = (node as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof node === 'string' ? node : undefined;
}

/**
 * Translate a dotted key (e.g. `nav.jobs`) for a locale.
 * Falls back to English, then to the key itself if missing everywhere.
 */
export function t(locale: Locale, key: string): string {
  return lookup(dictionaries[locale], key) ?? lookup(dictionaries.en, key) ?? key;
}
