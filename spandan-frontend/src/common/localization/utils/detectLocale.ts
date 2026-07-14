/**
 * detectLocale — pure locale resolution.
 *
 * Priority order (D-4 in context.md):
 *   1. localStorage[STORAGE_KEY] (explicit user choice)
 *   2. User preference (future: from auth store)
 *   3. navigator.language(s) (browser)
 *   4. APP_DEFAULT_LOCALE (fallback)
 *
 * The function is pure: it accepts the storage reader, browser languages, and
 * supported list as arguments. No side effects, no globals read directly.
 *
 * @example
 *   detectLocale({
 *     storage: localStorage,
 *     navigatorLanguages: navigator.languages,
 *     supported: SUPPORTED_LOCALES,
 *     fallback: FALLBACK_LOCALE,
 *   });
 */

import type { Locale } from '../types';
import {
  FALLBACK_LOCALE,
  LOCALE_STORAGE_KEY,
  SUPPORTED_LOCALES,
} from '../constants';

export interface DetectLocaleInput {
  /** Object implementing the Web Storage API. Pass `localStorage` in production; mock in tests. */
  readonly storage: Pick<Storage, 'getItem'>;
  /** Ordered list of browser languages. Pass `navigator.languages` in production. */
  readonly navigatorLanguages: ReadonlyArray<string>;
  /** Override the supported list (defaults to `SUPPORTED_LOCALES`). */
  readonly supported?: ReadonlyArray<Locale>;
  /** Override the fallback (defaults to `FALLBACK_LOCALE`). */
  readonly fallback?: Locale;
}

/**
 * Determine whether a BCP-47 tag matches a locale in the supported list.
 *
 * Supports exact match and primary-subtag match (e.g., `en-US` matches `en`).
 */
function matchesSupported(
  tag: string,
  supported: ReadonlyArray<Locale>,
): Locale | undefined {
  const normalized = tag.replace(/_/g, '-').trim().toLowerCase();
  if (!normalized) return undefined;
  for (const locale of supported) {
    if (normalized === locale) return locale;
    if (normalized.startsWith(`${locale}-`)) return locale;
  }
  return undefined;
}

export function detectLocale(input: DetectLocaleInput): Locale {
  const supported = input.supported ?? SUPPORTED_LOCALES;
  const fallback = input.fallback ?? FALLBACK_LOCALE;

  try {
    const stored = input.storage.getItem(LOCALE_STORAGE_KEY);
    if (stored) {
      const match = matchesSupported(stored, supported);
      if (match) return match;
    }
  } catch {
    // Storage access can fail in private mode or SSR — ignore.
  }

  for (const tag of input.navigatorLanguages) {
    const match = matchesSupported(tag, supported);
    if (match) return match;
  }

  return fallback;
}
