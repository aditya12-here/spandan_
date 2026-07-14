export function ensureLeadingSlash(s: string): string {
  return s.startsWith('/') ? s : `/${s}`;
}
