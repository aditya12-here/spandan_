/**
 * Common types for Data Display Components.
 *
 * These are reused across MetricCard, StatisticCard, SummaryCard, ScoreCard,
 * Leaderboard, ActivityFeed, and Timeline.
 *
 * The library is presentation-only: every numeric value is pre-computed by the
 * backend. Trend direction, comparison strings, and grade letters come from the
 * API. The frontend never derives analytics.
 */

export type TrendDirection = 'up' | 'down' | 'flat';

export type ComponentState =
  | 'default'
  | 'hover'
  | 'focus'
  | 'loading'
  | 'empty'
  | 'success'
  | 'warning'
  | 'error'
  | 'disabled'
  | 'selected';

/**
 * Pre-formatted comparison line, computed by the backend.
 * Example: "vs last session 79%" or "↑ 8 vs class average"
 */
export type ComparisonText = string;

/**
 * Number formatting contract for animated numeric values.
 * Backend often returns raw numbers; the formatter decides display.
 */
export type NumberFormatter = (n: number) => string;