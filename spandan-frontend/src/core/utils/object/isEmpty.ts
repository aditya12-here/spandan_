export function isEmpty(obj: Record<string, unknown> | null | undefined): boolean {
  if (obj == null) return true;
  return Object.keys(obj).length === 0;
}
