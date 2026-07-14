/**
 * Storage keys � single source of truth for every localStorage key.
 *
 * All keys follow the `spandan:<domain>:v<version>` convention via
 * the `namespacedKey()` helper from `core/state/persistence/namespace.ts`.
 *
 * This file provides human-readable, typed constants for every key used
 * across the codebase. Components should import from here instead of
 * hardcoding strings.
 */

// ========================
// Namespace
// ========================

/** Root namespace prefix for all Spandan localStorage keys. */
export const PERSIST_NAMESPACE = 'spandan' as const;

/** Default version for new stores. */
export const DEFAULT_PERSIST_VERSION = 1 as const;

/**
 * Compose a namespaced localStorage key.
 *
 * @example namespacedKey('auth', 1) // 'spandan:auth:v1'
 */
export function namespacedKey(store: string, version: number = DEFAULT_PERSIST_VERSION): string {
  return `${PERSIST_NAMESPACE}:${store}:v${version}`;
}

// ========================
// Zustand persisted store keys
// ========================

/** Auth store key (tokens, user, role). */
export const STORAGE_KEY_AUTH = namespacedKey('auth');

/** Layout store key (sidebar collapse, panel state). */
export const STORAGE_KEY_LAYOUT = namespacedKey('layout');

/** Theme store key (light / dark / system). */
export const STORAGE_KEY_THEME = namespacedKey('theme');

// ========================
// Non-Zustand keys (manual localStorage access)
// ========================

/** Search recents � recent search queries stored in localStorage. */
export const STORAGE_KEY_SEARCH_RECENTS = `${PERSIST_NAMESPACE}:search:recents` as const;

/** Theme key used by the design-system tokens (legacy, kept for backward compat). */
export const STORAGE_KEY_THEME_LEGACY = 'spandan-theme' as const;

// ========================
// Localization
// ========================

/** Locale preference key — written by the Zustand locale store. */
export const STORAGE_KEY_LOCALE = `${PERSIST_NAMESPACE}:locale:v1` as const;

// ========================
// Scroll restoration
// ========================

/** Prefix for localStorage keys used to persist scroll positions. */
export const STORAGE_KEY_SCROLL_PREFIX = `${PERSIST_NAMESPACE}:scroll:` as const;

// ========================
// Limits
// ========================

/** Maximum number of recent searches retained. */
export const SEARCH_RECENTS_LIMIT = 10 as const;
