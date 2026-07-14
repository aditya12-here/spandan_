export function formatNumber(
  n: number,
  options: Intl.NumberFormatOptions = {},
  locale?: string,
): string {
  return new Intl.NumberFormat(locale, options).format(n);
}
