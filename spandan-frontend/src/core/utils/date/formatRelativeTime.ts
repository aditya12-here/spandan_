const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

export function formatRelativeTime(
  d: Date,
  options: { numeric?: 'always' | 'auto'; style?: 'long' | 'short' | 'narrow' } = {},
  locale?: string,
): string {
  const now = Date.now();
  const diff = d.getTime() - now;
  const absDiff = Math.abs(diff);

  const rtf = new Intl.RelativeTimeFormat(locale, {
    numeric: options.numeric ?? 'auto',
    style: options.style ?? 'long',
  });

  if (absDiff < MINUTE) {
    return rtf.format(Math.round(diff / SECOND), 'second');
  }
  if (absDiff < HOUR) {
    return rtf.format(Math.round(diff / MINUTE), 'minute');
  }
  if (absDiff < DAY) {
    return rtf.format(Math.round(diff / HOUR), 'hour');
  }
  if (absDiff < WEEK) {
    return rtf.format(Math.round(diff / DAY), 'day');
  }
  if (absDiff < MONTH) {
    return rtf.format(Math.round(diff / WEEK), 'week');
  }
  if (absDiff < YEAR) {
    return rtf.format(Math.round(diff / MONTH), 'month');
  }
  return rtf.format(Math.round(diff / YEAR), 'year');
}
