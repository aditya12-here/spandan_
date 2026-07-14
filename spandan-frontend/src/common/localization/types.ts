/**
 * Localization types — single source of truth for all locale-related types.
 *
 * These types are imported across `localization/` and exported through the
 * barrel `index.ts` for module consumers.
 */

import type { TFunction } from 'i18next';

/**
 * Canonical list of supported locales (BCP-47 codes).
 *
 * To add a new locale:
 *   1. Add the code to `SUPPORTED_LOCALES` in `constants.ts`.
 *   2. Add a direction entry to `LOCALE_DIRECTIONS` in `constants.ts`.
 *   3. Create the corresponding JSON files in `locales/{locale}/`.
 *   4. The runtime will detect and load the new locale automatically.
 */
export type Locale = 'en';

/**
 * Writing direction of a locale.
 *   - 'ltr' — left-to-right (e.g., English)
 *   - 'rtl' — right-to-left (e.g., Arabic, Hebrew)
 */
export type Direction = 'ltr' | 'rtl';

/**
 * Translation namespace identifier.
 *
 * Used as `useTranslate('common:buttons.cancel')` — the prefix before the colon
 * must be a registered namespace.
 */
export type Namespace =
  | 'common'
  | 'errors'
  | 'validation'
  | 'navigation'
  | 'translation';

/**
 * Date format style presets.
 *
 * Maps to `Intl.DateTimeFormat` option combinations.
 */
export type DateStyle = 'short' | 'medium' | 'long' | 'full' | 'time' | 'datetime';

/**
 * Number format style presets.
 *
 * - 'decimal' — plain number with grouping separators
 * - 'percent' — multiplied by 100 and displayed with a % suffix
 * - 'currency' — currency-formatted (requires `currency` option)
 * - 'unit' — locale-aware unit formatting (e.g., "5 kg")
 */
export type NumberStyle = 'decimal' | 'percent' | 'currency' | 'unit';

/**
 * Relative time format style presets.
 */
export type RelativeTimeStyle = 'long' | 'short' | 'narrow';

/**
 * Options for date formatting.
 */
export interface FormatDateOptions {
  style?: DateStyle;
  /** Custom `Intl.DateTimeFormatOptions` override. Wins over `style`. */
  intl?: Intl.DateTimeFormatOptions;
}

/**
 * Options for number/currency/percent formatting.
 */
export interface FormatNumberOptions {
  style?: NumberStyle;
  /** Required when `style: 'currency'`. ISO 4217 currency code (e.g., 'USD', 'INR'). */
  currency?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  /** Custom `Intl.NumberFormatOptions` override. */
  intl?: Intl.NumberFormatOptions;
}

/**
 * Options for relative time formatting.
 */
export interface FormatRelativeTimeOptions {
  numeric?: 'always' | 'auto';
  style?: RelativeTimeStyle;
}

/**
 * Options for list formatting.
 */
export interface FormatListOptions {
  style?: 'long' | 'short' | 'narrow';
  type?: 'conjunction' | 'disjunction' | 'unit';
}

/**
 * Hook return for `useLocale()`.
 */
export interface UseLocaleReturn {
  /** Current active locale. */
  locale: Locale;
  /** Fallback locale used when a key is missing. */
  fallbackLocale: Locale;
  /** All supported locales in shipping order. */
  availableLocales: ReadonlyArray<Locale>;
  /** Localized human-readable name of the active locale. */
  displayName: string;
  /** Set the active locale. Persists, updates `<html lang>`, dispatches `aria-live`. */
  setLocale: (locale: Locale) => void;
  /** Check whether a locale is in the supported list. */
  isSupported: (locale: string) => locale is Locale;
}

/**
 * Typed translation function with namespace narrowing.
 */
export type TypedTFunction<_TNamespace extends Namespace | string = string> = TFunction;
