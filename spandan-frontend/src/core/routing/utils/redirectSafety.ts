/**
 * redirectSafety.ts — allowlist for `?from=` redirects.
 *
 * Decision D-11: never trust the from param blindly.
 *
 * Acceptable:
 *   - '/student/home'
 *   - '/teacher/sessions/123?foo=bar'
 *
 * Rejected:
 *   - '//evil.com'
 *   - 'https://evil.com'
 *   - 'javascript:alert(1)'
 *   - '' (empty)
 */
export function safeRedirectPath(input: unknown, role: string | null): string | null {
  if (typeof input !== 'string' || input.length === 0) return null;
  if (input.startsWith('//')) return null;
  if (input.includes(':')) {
    // Allow only http:, https:, mailto: NO — we only want same-origin.
    return null;
  }
  if (!input.startsWith('/')) return null;

  // Restrict to workspace-prefixed paths for the role.
  const allowedPrefixes = role
    ? ['/' + role.toLowerCase() + '/', '/settings', '/help', '/unauthorized', '/404']
    : ['/'];
  for (const prefix of allowedPrefixes) {
    if (input === prefix.slice(0, -1) || input.startsWith(prefix)) {
      return input;
    }
  }
  // Root path is always safe.
  if (input === '/') return '/';
  return null;
}

/**
 * Build a `?from=` query string from a path. Returns `''` if the path is unsafe.
 */
export function withFromParam(path: string): string {
  const safe = safeRedirectPath(path, null);
  if (safe === null) return '';
  return `?from=${encodeURIComponent(safe)}`;
}