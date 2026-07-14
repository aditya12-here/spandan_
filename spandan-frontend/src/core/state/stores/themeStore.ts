/**
 * Theme Store — global UI state for the theme.
 *
 * Decision D-6. Migrated from React Context (ThemeProvider) to Zustand
 * for consistency with other global UI stores. Persistence matches
 * the original Context behavior (key `spandan:theme:v1`).
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { namespacedKey } from '../persistence/namespace';
import { runMigration } from '../persistence/migration';
import { pickKeys } from '../persistence/partialize';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

interface ThemeState {
  mode: ThemeMode;
  resolved: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
  /** Apply the resolved theme to the document root. */
  apply: () => void;
  /** Reset to defaults (mode='system', resolved='light'). */
  reset: () => void;
}

const STORAGE_KEY = namespacedKey('theme', 1);
const PERSIST_VERSION = 1;

const initialState: Pick<ThemeState, 'mode' | 'resolved'> = {
  mode: 'system',
  resolved: 'light',
};

function detectSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(resolved: ResolvedTheme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', resolved);
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      ...initialState,
      setMode: (mode) => {
        const resolved: ResolvedTheme = mode === 'system' ? detectSystemTheme() : mode;
        set({ mode, resolved });
        applyTheme(resolved);
      },
      toggle: () => {
        const cur = get().mode;
        // Cycle: system → dark → light → system.
        // (Toggle "between" light and dark when the user has explicitly
        // chosen one; otherwise fall through to dark.)
        const nextMode: ThemeMode =
          cur === 'system' ? 'dark' : cur === 'dark' ? 'light' : 'system';
        const resolved: ResolvedTheme = nextMode === 'system' ? detectSystemTheme() : nextMode;
        set({ mode: nextMode, resolved });
        applyTheme(resolved);
      },
      apply: () => {
        applyTheme(get().resolved);
      },
      reset: () => {
        applyTheme(initialState.resolved);
        set({ ...initialState });
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      version: PERSIST_VERSION,
      // Persist only the user-chosen mode. `resolved` is recomputed on
      // hydration from system preference.
      partialize: pickKeys(['mode'] as const),
      migrate: (persistedState, version) =>
        runMigration<ThemeState>(
          persistedState,
          PERSIST_VERSION,
          { ...initialState, setMode: () => {}, toggle: () => {}, apply: () => {}, reset: () => {} },
          undefined,
          version,
        ),
    },
  ),
);