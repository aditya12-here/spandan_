/**
 * Assets constants — versioning, budgets, public path prefix.
 *
 * Bumping `ASSETS_VERSION` is the manual signal that asset content changed
 * in a cache-incompatible way. Vite handles per-file hash invalidation
 * automatically.
 */

import { APP_NAME } from '@/common/constants/app';

/** Semantic version of the assets bundle. */
export const ASSETS_VERSION = '1.0.0' as const;

/**
 * Per-category asset budget hints (bytes, gzipped size guidance).
 *
 * Tracked in tooling (future RE-AS-10 CI step) but not enforced in v1.
 */
export const ASSETS_BUDGET = {
  logo: { initial: 8_000, lazy: 0 },
  icons: { initial: 12_000, lazy: 32_000 },
  illustrations: { initial: 0, lazy: 60_000 },
  images: { initial: 32_000, lazy: 120_000 },
  fonts: { initial: 0, lazy: 0 },
  animations: { initial: 0, lazy: 80_000 },
  audio: { initial: 0, lazy: 16_000 },
  documents: { initial: 0, lazy: 0 },
} as const;

/** Vite's public root URL prefix. */
export const PUBLIC_PATH_PREFIX = '/' as const;

/** Folder under `public/` where static document templates live. */
export const PUBLIC_TEMPLATES_PATH = `${PUBLIC_PATH_PREFIX}templates/` as const;

/** Fallback application name for alt text generation. */
export const ASSETS_FALLBACK_APP_NAME = APP_NAME;