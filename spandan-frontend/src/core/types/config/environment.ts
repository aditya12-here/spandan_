export type EnvironmentType = 'development' | 'staging' | 'production' | 'test';

export interface Environment {
  type: EnvironmentType;
  apiUrl: string;
  wsUrl: string;
  version: string;
  buildNumber: string;
  commitHash: string;
  buildTime: string;
  isProduction: boolean;
  isDevelopment: boolean;
  isStaging: boolean;
  isTest: boolean;
}

export interface BuildInfo {
  version: string;
  buildNumber: string;
  commitHash: string;
  buildTime: string;
  environment: EnvironmentType;
}
