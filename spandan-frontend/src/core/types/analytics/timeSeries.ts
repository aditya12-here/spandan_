export interface TimeSeriesPoint {
  timestamp: string;
  value: number;
  label?: string;
  metadata?: Record<string, unknown>;
}

export interface TimeSeries {
  data: TimeSeriesPoint[];
  granularity: Granularity;
  total: number;
  average: number;
  min: number;
  max: number;
}

export type TimeRange = '7d' | '30d' | '90d' | '6m' | '1y' | 'all';

export type Granularity = 'hour' | 'day' | 'week' | 'month' | 'quarter' | 'year';
