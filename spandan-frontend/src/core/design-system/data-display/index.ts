// Data Display Components — re-export barrel for the public API.

export {
  MetricCard,
  StatisticCard,
  SummaryCard,
  InformationCard,
  SelectableCard,
} from './cards';
export type {
  MetricCardProps,
  MetricCardVariant,
  StatisticCardProps,
  SummaryCardProps,
  InlineMetric,
  InformationCardProps,
  SelectableCardProps,
} from './cards';

export { StatusBadge } from './status/StatusBadge';
export type { StatusValue } from './status/StatusBadge';

export {
  LinearProgress,
  CircularProgress,
  Stepper,
} from './progress/Progress';
export type { StepperStep } from './progress/Progress';

export { Timeline } from './timeline/Timeline';
export type { TimelineEvent, TimelineEventStatus } from './timeline/Timeline';

export { ActivityFeed } from './activity-feed/ActivityFeed';
export type { ActivityItem } from './activity-feed/ActivityFeed';

export { LeaderboardList } from './leaderboard/Leaderboard';
export type { LeaderboardEntry } from './leaderboard/Leaderboard';

export { ScoreCard } from './score/ScoreCard';
export type { ScoreCardProps, ScoreVariant } from './score/ScoreCard';

export { AnimatedNumber, formatters } from './number/AnimatedNumber';
export { useCountUp } from './hooks/useCountUp';
export { useRealtimeNumber } from './hooks/useRealtimeNumber';
export { useDelayedRender } from './hooks/useDelayedRender';

export { formatters as numberFormatters } from './utils/formatters';
export type { FormatterName } from './utils/formatters';

export type {
  TrendDirection,
  ComponentState,
  ComparisonText,
  NumberFormatter,
} from './types/common';