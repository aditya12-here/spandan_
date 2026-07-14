export function truncate(s: string, n: number, suffix = '...'): string {
  if (s.length <= n) return s;
  return s.slice(0, n - suffix.length) + suffix;
}
