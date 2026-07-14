export interface Stat {
  label: string;
  value: number;
  previousValue?: number;
  changePercent?: number;
  trend: 'up' | 'down' | 'stable';
  format?: 'number' | 'percent' | 'duration' | 'currency';
  icon?: string;
  color?: string;
}

export interface StatValue {
  current: number;
  previous: number | null;
  target: number | null;
}

export interface StatTrend {
  direction: 'up' | 'down' | 'stable';
  percent: number;
  absolute: number;
  period: string;
}
