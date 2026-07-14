export function initials(s: string, max = 2): string {
  return s
    .split(/\s+/)
    .slice(0, max)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}
