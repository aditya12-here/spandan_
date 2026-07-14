/**
 * ThemeProvider — back-compat wrapper around `useThemeStore`.
 *
 * The original implementation used React Context. Decision D-6 migrates
 * it to Zustand for consistency. This file keeps the public API
 * (`useTheme()`) for any code that imported it from the design-system path.
 */

import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useThemeStore, type ThemeMode as StoreThemeMode, type ResolvedTheme } from '@/core/state';

export type { ResolvedTheme };
export type ThemeMode = StoreThemeMode;

interface ThemeProviderProps {
  children: ReactNode;
  /** Initial mode before localStorage is consulted (defaults to 'system'). */
  defaultMode?: ThemeMode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  // Sync the data-theme attribute whenever the resolved theme changes.
  // `useThemeStore` is the source of truth for state; this provider only
  // does the imperative DOM side-effect.
  const resolved = useThemeStore((s) => s.resolved);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-theme', resolved);
  }, [resolved]);

  return <>{children}</>;
}

export function useTheme(): {
  mode: ThemeMode;
  resolved: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
} {
  const mode = useThemeStore((s) => s.mode);
  const resolved = useThemeStore((s) => s.resolved);
  const setMode = useThemeStore((s) => s.setMode);
  const toggle = useThemeStore((s) => s.toggle);
  return { mode, resolved, setMode, toggle };
}