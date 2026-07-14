export function formatPercent(
  n: number,
  options: Intl.NumberFormatOptions = { style: 'percent', maximumFractionDigits: 1 },
  locale?: string,
): string {
  return new Intl.NumberFormat(locale, options).format(n);
}
