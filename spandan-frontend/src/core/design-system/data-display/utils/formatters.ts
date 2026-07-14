import type { NumberFormatter } from '../types/common';

/**
 * Number formatting helpers for analytics values.
 *
 * Use these for any pre-computed metric that needs display formatting.
 * For raw backend values (where the API returns e.g. 0.87 for 87%), wrap in
 * `asPercent`. The backend already does most of this — these helpers exist
 * for cases where the value is raw.
 */

const identity: NumberFormatter = (n) => String(n);

const asPercent: NumberFormatter = (n) => `${(n * 100).toFixed(0)}%`;

const asPercentOneDecimal: NumberFormatter = (n) => `${(n * 100).toFixed(1)}%`;

const asDuration: NumberFormatter = (n) => `${n.toFixed(1)}s`;

const asMs: NumberFormatter = (n) => `${Math.round(n)}ms`;

/**
 * Compact number formatting (1234 → "1.2k", 1500000 → "1.5M").
 * For dashboard hero numbers that would otherwise overflow.
 */
const asCompact: NumberFormatter = (n) => {
  if (Math.abs(n) < 1000) return String(Math.round(n));
  if (Math.abs(n) < 1_000_000) return `${(n / 1000).toFixed(1)}k`;
  if (Math.abs(n) < 1_000_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  return `${(n / 1_000_000_000).toFixed(1)}B`;
};

/**
 * Rounded integer with thousands separators.
 */
const asInteger: NumberFormatter = (n) =>
  Math.round(n).toLocaleString('en-US');

/**
 * Trend percent formatter — backend already returns a string like "+12.3%",
 * but if raw: `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`
 */
const asTrendPercent: NumberFormatter = (n) => {
  const sign = n >= 0 ? '+' : '';
  return `${sign}${n.toFixed(1)}%`;
};

export const formatters = {
  identity,
  asPercent,
  asPercentOneDecimal,
  asDuration,
  asMs,
  asCompact,
  asInteger,
  asTrendPercent,
} as const;

export type FormatterName = keyof typeof formatters;