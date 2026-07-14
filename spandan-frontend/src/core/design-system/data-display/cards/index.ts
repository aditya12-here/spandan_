/**
 * Public API for the Data Display Card components.
 *
 * Re-exports the new production-grade MetricCard, StatisticCard, and
 * SummaryCard alongside the existing InformationCard and SelectableCard.
 * Backward compatibility: existing imports keep working via barrel re-exports.
 */

export { MetricCard } from './MetricCard';
export type { MetricCardProps, MetricCardVariant } from './MetricCard';

export { StatisticCard } from './StatisticCard';
export type { StatisticCardProps } from './StatisticCard';

export { SummaryCard } from './SummaryCard';
export type {
  SummaryCardProps,
  InlineMetric,
} from './SummaryCard';

export { InformationCard } from './InformationCard';
export type { InformationCardProps } from './InformationCard';

export { SelectableCard } from './SelectableCard';
export type { SelectableCardProps } from './SelectableCard';