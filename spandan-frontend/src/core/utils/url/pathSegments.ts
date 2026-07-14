export function pathSegments(p: string): string[] {
  return p.split('/').filter(Boolean);
}
