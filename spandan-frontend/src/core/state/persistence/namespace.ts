/**
 * Persistence namespace — every `localStorage` key prefixes with `spandan:`.
 *
 * Decision D-14 + D-15. Namespacing avoids collisions with other apps on the
 * same origin and gives us a single prefix to scrub if we ever need to wipe
 * state on logout.
 */

export const PERSIST_NAMESPACE = 'spandan';

/** Compose a namespaced localStorage key. */
export function namespacedKey(store: string, version: number): string {
  return `${PERSIST_NAMESPACE}:${store}:v${version}`;
}

/** Default version for new stores that haven't versioned themselves yet. */
export const DEFAULT_VERSION = 1;

/**
 * Whether the user has *any* Spandan state in `localStorage`. Used by
 * logout-clear logic to wipe all stores in one pass.
 */
export function hasAnyPersistedState(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(`${PERSIST_NAMESPACE}:`)) return true;
    }
  } catch {
    // localStorage blocked — assume no.
  }
  return false;
}

/** Clear all Spandan-namespaced keys. Used by logout + tests. */
export function clearAllPersistedState(): void {
  if (typeof window === 'undefined') return;
  try {
    const toRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(`${PERSIST_NAMESPACE}:`)) {
        toRemove.push(key);
      }
    }
    for (const key of toRemove) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // ignore quota / privacy errors
  }
}