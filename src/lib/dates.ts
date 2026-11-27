/**
 * Date helpers for JoonJob deadline badges and display.
 * All comparisons are done against the start of "today" (local time) so a
 * last date of today still counts as open, not expired.
 */

export type Locale = 'en' | 'hi' | 'as';

const LOCALE_TAG: Record<Locale, string> = {
  en: 'en-GB',
  hi: 'hi-IN',
  as: 'as-IN',
};

function startOfDay(d: Date): Date {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

/** True when the last date has passed (before the start of today). */
export function isExpired(lastDate: Date | null | undefined): boolean {
  if (!lastDate) return false;
  return startOfDay(lastDate) < startOfDay(new Date());
}

/**
 * True when the last date is still open but within the next 7 days
 * (including today). Expired dates are never "closing soon".
 */
export function isClosingSoon(lastDate: Date | null | undefined): boolean {
  if (!lastDate || isExpired(lastDate)) return false;
  const msLeft = startOfDay(lastDate).getTime() - startOfDay(new Date()).getTime();
  return msLeft < 7 * 24 * 60 * 60 * 1000;
}

/** Whole days remaining until the date (0 = today, negative = past). */
export function daysLeft(date: Date | null | undefined): number | null {
  if (!date) return null;
  const ms = startOfDay(date).getTime() - startOfDay(new Date()).getTime();
  return Math.round(ms / (24 * 60 * 60 * 1000));
}

/** Locale-aware long date, e.g. "5 December 2026" / "5 दिसंबर 2026". */
export function formatDate(date: Date | null | undefined, locale: Locale): string {
  if (!date) return '';
  return date.toLocaleDateString(LOCALE_TAG[locale], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** ISO date (YYYY-MM-DD) for JSON-LD / datetime attributes. */
export function toISODate(date: Date | null | undefined): string | undefined {
  if (!date) return undefined;
  return date.toISOString().split('T')[0];
}
