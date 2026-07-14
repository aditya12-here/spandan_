export interface FeatureFlags {
  realtimeDashboard: boolean;
  aiRecommendations: boolean;
  advancedAnalytics: boolean;
  bulkOperations: boolean;
  offlineMode: boolean;
  betaFeatures: boolean;
  darkMode: boolean;
  [key: string]: boolean;
}

export interface FeatureFlag {
  key: string;
  label: string;
  description: string;
  enabled: boolean;
  defaultValue: boolean;
  group?: string;
}

export type FlagState = 'enabled' | 'disabled' | 'loading' | 'error';
