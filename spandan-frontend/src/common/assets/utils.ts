/**
 * Assets utilities — pure helpers used across the assets layer.
 */

/**
 * Resolve a remote asset to a usable URL.
 *
 * v1 is an identity function — backend asset URLs are passed through.
 * v2 will absorb signed-URL logic and CDN-base assembly here.
 */
export function resolveRemoteAsset(asset: { url: string }): string {
  return asset.url;
}

/**
 * Build a `srcset` string from a list of `{ url, descriptor }` entries.
 *
 * @example
 *   buildSrcSet([
 *     { url: '/img-320.avif', descriptor: '320w' },
 *     { url: '/img-640.avif', descriptor: '640w' },
 *   ]);
 *   // → "/img-320.avif 320w, /img-640.avif 640w"
 */
export function buildSrcSet(
  entries: ReadonlyArray<{ url: string; descriptor: string }>,
): string {
  return entries.map((e) => `${e.url} ${e.descriptor}`).join(', ');
}

/**
 * Coalesce a value with an explicit fallback.
 * Used by helper components to compute the effective `alt` prop.
 */
export function withFallback<T>(value: T | undefined, fallback: T): T {
  return value === undefined ? fallback : value;
}