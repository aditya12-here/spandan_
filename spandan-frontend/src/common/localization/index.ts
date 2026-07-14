/**
 * Localization barrel — single import surface for the entire
 * `common/localization/` directory.
 *
 * @example
 *   import {
 *     useTranslate,
 *     useLocale,
 *     useFormatDate,
 *     useDirection,
 *   } from '@/common/localization';
 */

// Public React surface
export { LocalizationProvider } from './LocalizationProvider';

// Hooks
export { useTranslate } from './hooks/useTranslate';
export { useLocale } from './hooks/useLocale';
export { useDirection } from './hooks/useDirection';
export { useFormatDate } from './hooks/useFormatDate';
export { useFormatNumber } from './hooks/useFormatNumber';
export { useFormatRelativeTime } from './hooks/useFormatRelativeTime';
export { useFormatList } from './hooks/useFormatList';

// Store (rarely needed outside provider/tests)
export { useLocaleStore, initialLocale } from './store/localeStore';

// Pure utilities (for non-React callers and tests)
export { detectLocale } from './utils/detectLocale';
export type { DetectLocaleInput } from './utils/detectLocale';
export { resolveDirection } from './utils/resolveDirection';
export { announceLocaleChange } from './utils/announceLocaleChange';
export {
  getDateTimeFormatter,
  getNumberFormatter,
  getRelativeTimeFormatter,
  getListFormatter,
  clearAllFormatterCaches,
} from './utils/formatCaches';

// Constants
export {
  SUPPORTED_LOCALES,
  LOCALE_DIRECTIONS,
  LOCALE_DISPLAY_NAMES,
  FALLBACK_LOCALE,
  EAGER_NAMESPACES,
  LOCALE_STORAGE_KEY,
} from './constants';

// Types
export type {
  Locale,
  Direction,
  Namespace,
  DateStyle,
  NumberStyle,
  RelativeTimeStyle,
  FormatDateOptions,
  FormatNumberOptions,
  FormatRelativeTimeOptions,
  FormatListOptions,
  UseLocaleReturn,
  TypedTFunction,
} from './types';

// i18n runtime (advanced usage; most consumers use hooks)
export { initI18n, getI18n } from './i18n';
