/**
 * Shared `partialize` helpers for Zustand `persist`.
 *
 * Decision D-13. Only allowlisted fields land in `localStorage` —
 * sensitive data that shouldn't persist can be excluded.
 */

/** A `partialize` that returns every key. */
export function partializeAll<T extends object>(state: T): T {
  return state;
}

/**
 * Build a `partialize` from an allowlist of keys. Other keys are dropped.
 *
 * Usage:
 *   persist(initializer, {
 *     name: 'spandan:layout:v1',
 *     partialize: pickKeys<LayoutState>(['sidebarCollapsed']),
 *   })
 */
export function pickKeys<TState extends object, K extends keyof TState>(
  keys: readonly K[],
): (state: TState) => Partial<Pick<TState, K>> {
  return (state: TState): Partial<Pick<TState, K>> => {
    const picked: Partial<Pick<TState, K>> = {};
    for (const key of keys) {
      if (key in state) {
        (picked as Record<string, unknown>)[key as string] = (
          state as Record<string, unknown>
        )[key as string];
      }
    }
    return picked;
  };
}

/**
 * Build a `partialize` from a denylist of keys. Other keys are kept.
 *
 * Usage:
 *   persist(initializer, {
 *     name: 'spandan:ws:v1',
 *     partialize: dropKeys<WsState>(['lastError']),
 *   })
 */
export function dropKeys<TState extends object>(
  keys: readonly string[],
): (state: TState) => Partial<TState> {
  return (state: TState): Partial<TState> => {
    const dropped: Partial<TState> = {};
    for (const k of Object.keys(state)) {
      if (!keys.includes(k)) {
        (dropped as Record<string, unknown>)[k] = (state as Record<string, unknown>)[k];
      }
    }
    return dropped;
  };
}