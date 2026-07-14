export function isEmpty(s: string | null | undefined): boolean {
  if (s == null) return true;
  return s.trim().length === 0;
}
