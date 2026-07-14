/**
 * Locale loader — Vite-friendly dynamic import for translation JSON files.
 *
 * `import.meta.glob` produces a synchronous map at build time:
 *   - Each `(locale, namespace)` pair becomes a separate Vite chunk.
 *   - On first access, the chunk is fetched and parsed.
 *   - Vite tree-shakes locales that are not referenced.
 *
 * Used by `i18n.ts` to wire the `i18next-resources-to-backend` backend.
 */

import type { Locale } from '../types';
import { SUPPORTED_LOCALES } from '../constants';

type LocaleModule = { default: Record<string, unknown> };
type LocaleLoader = () => Promise<LocaleModule>;

/**
 * Build the import map for all supported locales by glob-importing each
 * locale's `*.json` files.
 *
 * v1 ships only `en`. As additional locales are added, their directories
 * appear in the glob expansion and become available without code changes.
 */
const ENGLISH_LOADERS: Record<string, LocaleLoader> = import.meta.glob<LocaleModule>(
  './en/*.json',
  { eager: false },
);

/**
 * Per-locale loader maps. v1 only has English.
 */
function buildLocaleLoaders(): Record<string, Record<string, LocaleLoader>> {
  const out: Record<string, Record<string, LocaleLoader>> = {};
  for (const locale of SUPPORTED_LOCALES) {
    if (locale === 'en') {
      out.en = ENGLISH_LOADERS;
      continue;
    }
    out[locale] = {};
  }
  return out;
}

const LOCALE_LOADERS = buildLocaleLoaders();

/**
 * Lookup the dynamic import for a `(locale, namespace)` pair.
 * Returns `undefined` if no JSON exists for the requested combination.
 */
export function getLocaleLoader(
  locale: Locale,
  namespace: string,
): LocaleLoader | undefined {
  return LOCALE_LOADERS[locale]?.[`./${namespace}.json`];
}

/**
 * Resolve all namespaces available for a locale (used for debugging and tests).
 */
export function getAvailableNamespaces(locale: Locale): ReadonlyArray<string> {
  const loaders = LOCALE_LOADERS[locale] ?? {};
  return Object.keys(loaders).map((path) =>
    path.replace(/^\.\//, '').replace(/\.json$/, ''),
  );
}
