export function isAbsoluteUrl(s: string): boolean {
  try {
    return new URL(s).protocol.startsWith('http');
  } catch {
    return false;
  }
}
