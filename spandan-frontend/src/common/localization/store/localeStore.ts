/**
 * localeStore — Zustand store for the active locale.
 *
 * Holds the active locale and exposes a setter. The store is the single
 * source of truth for `<LocalizationProvider>`; it intentionally does NOT
 * call i18next directly — the provider bridges the store to i18next and to
 * the `<html lang>` / `<html dir>` attributes.
 *
 * Persistence: writes to a namespaced localStorage key via Zustand's
 * `persist` middleware. Cross-tab sync is handled via the `storage`
 * reconciliation that the provider performs on focus.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { detectLocale, type DetectLocaleInput } from '../utils/detectLocale';
import { FALLBACK_LOCALE, SUPPORTED_LOCALES } from '../constants';
import type { Locale } from '../types';

export interface LocaleStoreState {
  /** Active locale. */
  locale: Locale;
  /** True once the store has re-hydrated from localStorage. */
  hasHydrated: boolean;
  /** Set the active locale. The store does not perform side-effects. */
  setLocale: (locale: Locale) => void;
  /** Mark the store as hydrated after persist's `onRehydrateStorage` callback. */
  _setHydrated: (hydrated: boolean) => void;
}

const STORAGE_NAME = 'spandan:locale:v1';

function isSupported(value: string): value is Locale {
  return (SUPPORTED_LOCALES as ReadonlyArray<string>).includes(value);
}

export function initialLocale(): Locale {
  const browserLanguages =
    typeof navigator !== 'undefined' && Array.isArray(navigator.languages)
      ? navigator.languages
      : typeof navigator !== 'undefined'
        ? [navigator.language]
        : [];
  const detected = detectLocale({
    storage: {
      getItem: (key: string) => {
        try {
          return typeof localStorage !== 'undefined'
            ? localStorage.getItem(key)
            : null;
        } catch {
          return null;
        }
      },
    },
    navigatorLanguages: browserLanguages,
    fallback: FALLBACK_LOCALE,
  } satisfies DetectLocaleInput);
  return isSupported(detected) ? detected : FALLBACK_LOCALE;
}

export const useLocaleStore = create<LocaleStoreState>()(
  persist(
    (set) => ({
      locale: initialLocale(),
      hasHydrated: false,
      setLocale: (locale) => set({ locale }),
      _setHydrated: (hydrated) => set({ hasHydrated: hydrated }),
    }),
    {
      name: STORAGE_NAME,
      storage: createJSONStorage(() => {
        if (typeof localStorage === 'undefined') {
          return {
            getItem: () => null,
            setItem: () => {},
            removeItem: () => {},
          };
        }
        return localStorage;
      }),
      partialize: (state) => ({ locale: state.locale }),
      onRehydrateStorage: () => (state) => {
        // After rehydrate, mark hydrated; if the persisted value is not a
        // supported locale (e.g., an old build persisted a removed locale),
        // fall back to the default.
        if (!state) return;
        if (!isSupported(state.locale)) {
          state.locale = FALLBACK_LOCALE;
        }
        state.hasHydrated = true;
      },
      version: 1,
    },
  ),
);
