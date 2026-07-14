/**
 * useHasHydrated — wait until a Zustand `persist`-backed store has
 * rehydrated from `localStorage`.
 *
 * Decision D-22. Components that read a persisted store on first render
 * see defaults until hydration completes. Without this hook, the user
 * would see default-theme → stored-theme flash on reload.
 *
 * Usage:
 *   const hydrated = useHasHydrated(useThemeStore);
 *   if (!hydrated) return <Skeleton />;
 *   return <ThemedView />;
 */
import { useEffect, useState } from 'react';
import type { StoreApi, UseBoundStore } from 'zustand';

type WithPersist<T> = T & {
  persist?: {
    hasHydrated(): boolean;
    onHydrate(cb: () => void): () => () => void;
  };
};

export function useHasHydrated<T extends object>(
  store: UseBoundStore<StoreApi<T>>,
): boolean {
  const persistApi = (store as unknown as WithPersist<T>).persist;
  const [hydrated, setHydrated] = useState<boolean>(() => {
    return persistApi?.hasHydrated() ?? true;
  });

  useEffect(() => {
    if (!persistApi) {
      setHydrated(true);
      return;
    }
    // If we're already hydrated, no need to subscribe.
    if (persistApi.hasHydrated()) {
      setHydrated(true);
      return;
    }
    const unsub = persistApi.onHydrate(() => setHydrated(true));
    return () => {
      unsub();
      // Reset to false so a re-mount shows the default briefly.
      setHydrated(false);
    };
  }, [store]);

  return hydrated;
}