export interface Trend {
  metric: string;
  direction: TrendDirection;
  percentChange: number;
  absoluteChange: number;
  periodStart: string;
  periodEnd: string;
  isSignificant: boolean;
  confidence?: number;
}

export type TrendDirection = 'up' | 'down' | 'stable';

export interface TrendComparison {
  current: Trend;
  previous: Trend;
  variance: number;
}
