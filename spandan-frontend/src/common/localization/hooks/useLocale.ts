/**
 * useLocale — read and change the active locale.
 *
 * Returns the current locale, the supported list, the fallback, and a setter.
 * The setter is wired through the Zustand store and triggers:
 *   1. i18next `changeLanguage`
 *   2. `<html lang>` / `<html dir>` updates
 *   3. Screen-reader announcement
 *   4. localStorage persistence
 *
 * @example
 *   const { locale, setLocale, availableLocales } = useLocale();
 *   return <select value={locale} onChange={(e) => setLocale(e.target.value)}>...</select>;
 */

import { useCallback } from 'react';

import { useLocaleStore } from '../store/localeStore';
import {
  FALLBACK_LOCALE,
  LOCALE_DISPLAY_NAMES,
  SUPPORTED_LOCALES,
} from '../constants';
import type { Locale, UseLocaleReturn } from '../types';

export function useLocale(): UseLocaleReturn {
  const locale = useLocaleStore((state) => state.locale);
  const setLocaleStore = useLocaleStore((state) => state.setLocale);

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleStore(next);
    },
    [setLocaleStore],
  );

  const isSupported = useCallback(
    (value: string): value is Locale =>
      (SUPPORTED_LOCALES as ReadonlyArray<string>).includes(value),
    [],
  );

  return {
    locale,
    fallbackLocale: FALLBACK_LOCALE,
    availableLocales: SUPPORTED_LOCALES,
    displayName: LOCALE_DISPLAY_NAMES[locale] ?? locale,
    setLocale,
    isSupported,
  };
}
