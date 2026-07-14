export function maskToken(t: string): string {
  if (t.length <= 8) return t.slice(0, 4) + '...' + t.slice(-4);
  return t.slice(0, 4) + '...' + t.slice(-4);
}
