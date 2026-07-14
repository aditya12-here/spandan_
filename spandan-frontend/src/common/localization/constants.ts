/**
 * Localization constants — locale list, direction map, default locale.
 *
 * This file owns the canonical lists. Hooks, the locale store, and the
 * provider all consume from here.
 */

import { APP_DEFAULT_LOCALE } from '@/common/constants/app';
import type { Direction, Locale } from './types';

/**
 * Canonical list of supported locales (BCP-47 codes).
 *
 * v1 ships only English. The architecture is designed to absorb additional
 * locales without code changes — add to this list, add direction entry, ship
 * JSON files. The detector and provider will pick them up automatically.
 */
export const SUPPORTED_LOCALES: ReadonlyArray<Locale> = ['en'] as const;

/**
 * Direction for each supported locale.
 *
 * Future RTL locales (e.g., 'ar', 'he', 'fa', 'ur') will be added here as
 * their direction is canonical for the language.
 */
export const LOCALE_DIRECTIONS: Readonly<Record<Locale, Direction>> = {
  en: 'ltr',
} as const;

/**
 * Human-readable, locale-aware names of each supported locale.
 * These are the values shown in the language picker UI.
 */
export const LOCALE_DISPLAY_NAMES: Readonly<Record<Locale, string>> = {
  en: 'English',
} as const;

/**
 * Default fallback locale (used when a translation key is missing in the
 * active locale, and also the boot value when no preference is detected).
 */
export const FALLBACK_LOCALE: Locale = (APP_DEFAULT_LOCALE as Locale) ?? 'en';

/**
 * Default namespaces eagerly loaded on boot.
 *
 * Only the minimum required for first paint is eager. All other namespaces
 * load on demand via the lazy backend.
 */
export const EAGER_NAMESPACES: ReadonlyArray<string> = ['common'] as const;

/**
 * Storage key for locale preference. Stored as a plain string for the
 * detector; the locale store uses Zustand persistence (which writes to its
 * own key). This key is used by the pre-mount `<script>` in `index.html`.
 */
export const LOCALE_STORAGE_KEY = 'spandan:locale:v1' as const;
