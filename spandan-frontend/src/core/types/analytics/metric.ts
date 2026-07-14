export interface Metric {
  id: string;
  name: string;
  value: number;
  unit?: string;
  category: MetricCategory;
  threshold?: MetricThreshold;
  timestamp: string;
}

export interface MetricCard {
  metric: Metric;
  sparkline?: number[];
  trend?: 'up' | 'down' | 'stable';
  changePercent?: number;
  loading: boolean;
}

export type MetricCategory =
  | 'engagement'
  | 'participation'
  | 'performance'
  | 'attendance'
  | 'retention'
  | 'satisfaction'
  | 'growth'
  | 'custom';

export interface MetricThreshold {
  warning: number;
  critical: number;
  target: number;
}
