export { StudentAnalytics } from './StudentAnalytics';

export { useAnalyticsDetail } from './api/queries';
export { useComparisonData } from './hooks/useComparisonData';

export { MetricsGrid } from './components/MetricsGrid';
export { TrendChart } from './components/TrendChart';
export { BreakdownChart } from './components/BreakdownChart';
export { StreakSection } from './components/StreakSection';
export { ComparisonSection } from './components/ComparisonSection';
export { SummaryHeader } from './components/SummaryHeader';

export { formatPercent, formatResponseTime, formatDiff, formatCount } from './utils/formatters';
export { TIME_RANGE_PRESETS, getPeriodLabel } from './utils/period';

export type {
  StudentAnalyticsDetailDTO,
  StreakHistoryEntry,
  StudentTrendPoint,
  TimeRangePreset,
  PeriodOption,
  QuickLateBreakdown,
  ClassComparisonData,
} from './types';
