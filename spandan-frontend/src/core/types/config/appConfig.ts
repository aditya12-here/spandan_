import type { FeatureFlags } from './featureFlags';

export interface AppConfig {
  api: ApiConfig;
  auth: AuthConfig;
  ui: UIConfig;
  features: FeatureFlags;
  analytics: AnalyticsConfig;
}

export interface ApiConfig {
  baseUrl: string;
  timeout: number;
  retryAttempts: number;
  retryDelay: number;
}

export interface AuthConfig {
  tokenKey: string;
  refreshThreshold: number;
  sessionTimeout: number;
}

export interface UIConfig {
  defaultTheme: 'light' | 'dark' | 'system';
  sidebarCollapsed: boolean;
  itemsPerPage: number;
}

export interface AnalyticsConfig {
  enabled: boolean;
  provider: string;
  trackingId?: string;
}

export type AppConfigKey = keyof AppConfig;
