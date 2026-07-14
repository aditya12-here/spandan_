export function formatDate(
  d: Date,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  },
  locale?: string,
): string {
  return new Intl.DateTimeFormat(locale, options).format(d);
}
