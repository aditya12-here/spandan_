/**
 * AppConfigProvider — central, typed access to `import.meta.env`.
 *
 * Decision D-10. Reads `import.meta.env` once at mount. `useAppConfig()`
 * returns a frozen snapshot — no per-render allocation.
 */

import { createContext, useContext, useMemo, type ReactNode } from 'react';

export interface AppConfig {
  readonly apiBaseUrl: string;
  readonly wsBaseUrl: string;
  readonly environment: 'development' | 'staging' | 'production' | 'test';
  readonly version: string;
  readonly buildHash: string | undefined;
  readonly featureFlags: Readonly<Record<string, boolean>>;
}

const DEFAULT: AppConfig = Object.freeze({
  apiBaseUrl: (import.meta.env.VITE_API_BASE as string | undefined) ?? '/api',
  wsBaseUrl: (import.meta.env.VITE_WS_TARGET as string | undefined) ?? '/ws',
  environment: (import.meta.env.MODE as AppConfig['environment']) ?? 'development',
  version: (import.meta.env.VITE_VERSION as string | undefined) ?? '0.1.0',
  buildHash: import.meta.env.VITE_BUILD_HASH as string | undefined,
  featureFlags: {},
});

const AppConfigContext = createContext<AppConfig>(DEFAULT);

interface AppConfigProviderProps {
  children: ReactNode;
  /**
   * Test override — pass a custom config (mostly used in `composeTestProviders`).
   * Production code never passes this; reads `import.meta.env` instead.
   */
  override?: Partial<AppConfig>;
}

export function AppConfigProvider({ children, override }: AppConfigProviderProps) {
  const value = useMemo<AppConfig>(() => {
    if (!override) return DEFAULT;
    return Object.freeze({ ...DEFAULT, ...override });
  }, [override]);

  return <AppConfigContext.Provider value={value}>{children}</AppConfigContext.Provider>;
}

export function useAppConfig(): AppConfig {
  return useContext(AppConfigContext);
}