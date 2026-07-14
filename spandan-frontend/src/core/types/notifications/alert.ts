export interface Alert {
  id: string;
  severity: AlertSeverity;
  title: string;
  message?: string;
  category: AlertCategory;
  actionUrl?: string;
  isDismissed: boolean;
  createdAt: string;
  expiresAt?: string;
}

export type AlertSeverity = 'info' | 'warning' | 'error' | 'critical';

export type AlertCategory =
  | 'system'
  | 'security'
  | 'performance'
  | 'usage'
  | 'billing'
  | 'update';
