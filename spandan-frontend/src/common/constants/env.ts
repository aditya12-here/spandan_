import { APP_VERSION } from './app';

export interface EnvConfig {
  readonly apiBaseUrl: string;
  readonly wsBaseUrl: string;
  readonly environment: 'development' | 'staging' | 'production' | 'test';
  readonly version: string;
  readonly buildHash: string | undefined;
  readonly maintenanceMode: boolean;
}

let cached: EnvConfig | undefined;

export function getEnv(): EnvConfig {
  if (cached) return cached;

  const env = import.meta.env;

  cached = Object.freeze({
    apiBaseUrl: (env.VITE_API_BASE as string | undefined) ?? '/api',
    wsBaseUrl: (env.VITE_WS_TARGET as string | undefined) ?? '/ws',
    environment: (env.MODE as EnvConfig['environment']) ?? 'development',
    version: (env.VITE_VERSION as string | undefined) ?? APP_VERSION,
    buildHash: env.VITE_BUILD_HASH as string | undefined,
    maintenanceMode: env.VITE_MAINTENANCE_MODE === 'true',
  });

  return cached;
}

export function isDev(): boolean {
  return getEnv().environment === 'development';
}

export function isProduction(): boolean {
  return getEnv().environment === 'production';
}

/** Frozen singleton — ensure consistent reads across the app. */
export const ENV: EnvConfig = getEnv();
