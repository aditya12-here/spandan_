export interface Comparison {
  label: string;
  currentValue: number;
  comparisonValue: number;
  difference: number;
  differencePercent: number;
  direction: 'increase' | 'decrease' | 'same';
}

export interface ComparisonGroup {
  title: string;
  comparisons: Comparison[];
  period: string;
}

export interface Benchmark {
  metric: string;
  value: number;
  benchmark: number;
  percentile: number;
  status: 'above' | 'below' | 'at';
}
