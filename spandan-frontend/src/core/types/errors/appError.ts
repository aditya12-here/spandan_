export type ErrorSeverity = 'info' | 'warning' | 'error' | 'critical';

export interface ErrorContext {
  component?: string;
  action?: string;
  metadata?: Record<string, unknown>;
}

export interface AppError {
  message: string;
  code: string;
  status?: number;
  severity: ErrorSeverity;
  context?: ErrorContext;
  timestamp: string;
  retryAfter?: number;
  details?: unknown;
}
