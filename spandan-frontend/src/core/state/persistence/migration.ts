/**
 * Migration helper for persisted Zustand state.
 *
 * Decision D-15. Each persisted store declares a `version`. On version
 * mismatch, a migrate function is invoked; if absent, defaults are used.
 */

import { DEFAULT_VERSION } from './namespace';

/**
 * Run a migration if the persisted version doesn't match the current version.
 *
 * If the persisted version is missing, we assume version 1 (back-compat).
 *
 * If the migrate function throws, defaults are used (the user logs in again
 * and we don't want to brick them).
 */
export function runMigration<T>(
  persisted: unknown,
  currentVersion: number,
  defaults: T,
  migrate?: ((persisted: unknown, fromVersion: number) => T | unknown) | undefined,
  persistedVersion?: number,
): T {
  const fromVersion = persistedVersion ?? DEFAULT_VERSION;

  if (fromVersion === currentVersion) {
    return persisted as T;
  }

  if (!migrate) {
    return defaults;
  }

  try {
    const migrated = migrate(persisted, fromVersion) as T;
    return migrated;
  } catch {
    return defaults;
  }
}

/**
 * Helper: build the `migrate` and `version` options for Zustand's `persist` middleware.
 *
 * Usage:
 *   persist(initializer, { name, version: 2, migrate: makeMigration({ ... }) })
 */
export function makeMigration(
  migrators: Record<number, (persisted: unknown) => unknown>,
): (persisted: unknown, fromVersion: number) => unknown {
  return (persisted, fromVersion) => {
    const fn = migrators[fromVersion];
    return fn ? fn(persisted) : persisted;
  };
}