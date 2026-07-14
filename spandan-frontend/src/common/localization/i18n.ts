/**
 * i18n — singleton initialization for the i18next library.
 *
 * This is the ONLY place i18next is configured. The instance is imported
 * by `LocalizationProvider`, which wires it into React via react-i18next.
 *
 * Plugins wired here:
 *   - LanguageDetector: detects `navigator.language(s)` for first-run choice.
 *   - resourcesToBackend: lazy-loads `(locale, namespace)` JSON via
 *     `import.meta.glob` chunks (Vite-friendly).
 *
 * Detector order is overridden — we use the localStorage value first via
 * our own detector in `detectLocale.ts`. The i18next detector is kept as a
 * fallback for any i18next call sites that bypass our locale store.
 *
 * Bootstrap note: this module is imported by `LocalizationProvider`, which
 * runs in React's strict mode (twice in dev). The init call is idempotent;
 * subsequent calls short-circuit.
 */

import i18next, { type i18n as I18nInstance, type Resource } from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import resourcesToBackend from 'i18next-resources-to-backend';

import {
  EAGER_NAMESPACES,
  FALLBACK_LOCALE,
  SUPPORTED_LOCALES,
} from './constants';
import { getLocaleLoader } from './locales';
import type { Locale } from './types';

import '../declarations';

let cached: I18nInstance | undefined;

async function initEagerNamespaces(instance: I18nInstance): Promise<void> {
  await Promise.all(
    EAGER_NAMESPACES.flatMap((namespace) =>
      SUPPORTED_LOCALES.map(async (locale) => {
        const loader = getLocaleLoader(locale, namespace);
        if (!loader) return;
        const mod = await loader();
        instance.addResourceBundle(
          locale,
          namespace,
          mod.default as Resource[string],
          true,
          true,
        );
      }),
    ),
  );
}

/**
 * Initialize the i18next singleton. Idempotent — calling more than once is
 * a no-op and returns the cached instance.
 */
export async function initI18n(locale: Locale): Promise<I18nInstance> {
  if (cached) return cached;

  const instance = i18next
    .createInstance()
    .use(LanguageDetector)
    .use(
      resourcesToBackend(async (language: string, namespace: string) => {
        const loader = getLocaleLoader(language as Locale, namespace);
        if (!loader) return null;
        const mod = await loader();
        return mod.default as Resource[string];
      }),
    );

  await instance.init({
    lng: locale,
    fallbackLng: FALLBACK_LOCALE,
    supportedLngs: SUPPORTED_LOCALES as unknown as string[],
    defaultNS: 'common',
    ns: [...EAGER_NAMESPACES],
    partialBundledLanguages: true,
    fallbackNS: 'common',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: [],
      lookupLocalStorage: 'spandan:locale:v1',
    },
    returnEmptyString: false,
    returnNull: false,
    saveMissing: import.meta.env.DEV,
    missingKeyHandler: (
      _lngs: ReadonlyArray<string>,
      _ns: string | ReadonlyArray<string>,
      key: string,
    ) => {
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.warn(`[i18n] missing key: ${key}`);
      }
    },
    react: {
      useSuspense: true,
    },
  });

  await initEagerNamespaces(instance);

  cached = instance;
  return cached;
}

/**
 * Read-only access to the already-initialized instance. Throws if i18n has
 * not been initialized yet — call `initI18n()` once at app boot.
 */
export function getI18n(): I18nInstance {
  if (!cached) {
    throw new Error(
      '[localization] i18n has not been initialized. Call initI18n() at app boot.',
    );
  }
  return cached;
}

/** Reset for tests only. */
export function _resetI18nForTests(): void {
  cached = undefined;
}
