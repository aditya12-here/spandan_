/**
 * LocalizationProvider — wires the locale store to i18next and to the DOM.
 *
 * Responsibilities:
 *   - Initialize i18next once (idempotent).
 *   - Subscribe to the locale store; on change, call
 *     `i18next.changeLanguage()` and update `<html lang>` / `<html dir>`.
 *   - Dispatch a polite screen-reader announcement when the language flips.
 *   - Render an `I18nextProvider` so that `useTranslation()` works in
 *     any descendant.
 *
 * This provider reads from `useLocaleStore` — it does NOT call the store
 * during render to avoid feedback loops; it uses `useEffect` for side-
 * effects.
 */

import { useEffect, useState, type ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import type { i18n as I18nInstance } from 'i18next';

import { initI18n } from './i18n';
import { useLocaleStore } from './store/localeStore';
import { announceLocaleChange } from './utils/announceLocaleChange';
import { resolveDirection } from './utils/resolveDirection';
import { SUPPORTED_LOCALES } from './constants';
import type { Locale } from './types';

import './declarations';

interface LocalizationProviderProps {
  children: ReactNode;
}

/**
 * Verify the value is in the supported list. Returns the input unchanged
 * when valid; otherwise returns the default.
 */
function coerceLocale(value: string): Locale {
  return (SUPPORTED_LOCALES as ReadonlyArray<string>).includes(value)
    ? (value as Locale)
    : (SUPPORTED_LOCALES[0] as Locale);
}

/**
 * Apply locale-driven changes to the document root: `lang` and `dir`.
 * Idempotent.
 */
function syncHtmlAttributes(locale: Locale): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('lang', locale);
  root.setAttribute('dir', resolveDirection(locale));
}

export function LocalizationProvider({ children }: LocalizationProviderProps) {
  const locale = useLocaleStore((state) => state.locale);
  const setLocale = useLocaleStore((state) => state.setLocale);
  const [i18nInstance, setI18nInstance] = useState<I18nInstance | undefined>(
    undefined,
  );

  // Initialize i18next on first render.
  useEffect(() => {
    let cancelled = false;
    const initial = coerceLocale(locale);

    initI18n(initial)
      .then((instance) => {
        if (cancelled) return;
        setI18nInstance(instance);
        syncHtmlAttributes(initial);
      })
      .catch((error: unknown) => {
        // eslint-disable-next-line no-console
        console.error('[LocalizationProvider] init failed:', error);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // React to locale store changes.
  useEffect(() => {
    const target = coerceLocale(locale);
    let cancelled = false;

    initI18n(target)
      .then((instance) => {
        if (cancelled) return;
        setI18nInstance(instance);
        return instance.changeLanguage(target);
      })
      .then(() => {
        if (cancelled) return;
        syncHtmlAttributes(target);
        announceLocaleChange(target);
      })
      .catch((error: unknown) => {
        // eslint-disable-next-line no-console
        console.error('[LocalizationProvider] changeLanguage failed:', error);
      });

    return () => {
      cancelled = true;
    };
  }, [locale]);

  // Cross-tab sync via `storage` events.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    function onStorage(event: StorageEvent) {
      if (!event.key || event.key !== 'spandan:locale:v1') return;
      try {
        const raw = event.newValue;
        if (!raw) return;
        const parsed = JSON.parse(raw) as { state?: { locale?: string } };
        const next = parsed.state?.locale;
        if (typeof next === 'string') {
          setLocale(coerceLocale(next));
        }
      } catch {
        // Ignore malformed storage payloads.
      }
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [setLocale]);

  if (!i18nInstance) {
    return <>{children}</>;
  }

  return <I18nextProvider i18n={i18nInstance}>{children}</I18nextProvider>;
}
