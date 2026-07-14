export function formatCurrency(
  n: number,
  currency = 'USD',
  options: Intl.NumberFormatOptions = { style: 'currency', currency },
  locale?: string,
): string {
  return new Intl.NumberFormat(locale, { ...options, style: 'currency', currency }).format(n);
}
