export function responseType(
  headers: Headers | Record<string, string>,
): 'json' | 'blob' | 'text' {
  const contentType =
    typeof (headers as Headers).get === 'function'
      ? (headers as Headers).get('content-type')
      : (headers as Record<string, string>)['content-type'];

  if (!contentType) return 'json';
  if (contentType.includes('json')) return 'json';
  if (
    contentType.includes('octet-stream') ||
    contentType.includes('pdf') ||
    contentType.includes('zip') ||
    contentType.startsWith('image/') ||
    contentType.startsWith('audio/') ||
    contentType.startsWith('video/')
  ) {
    return 'blob';
  }
  return 'text';
}
