export function ifNoneMatch(
  headers: Headers | Record<string, string>,
): string | null {
  const etag =
    typeof (headers as Headers).get === 'function'
      ? (headers as Headers).get('etag')
      : (headers as Record<string, string>)['etag'];
  return etag ?? null;
}
