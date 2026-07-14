import { cn } from '@/core/design-system/foundation/cn';
import { useCountUp } from '../hooks/useCountUp';

type Formatter = (n: number) => string;

const identity: Formatter = (n) => String(n);
const asPercent: Formatter = (n) => `${(n * 100).toFixed(0)}%`;
const asDuration: Formatter = (n) => `${n.toFixed(1)}s`;

/**
 * AnimatedNumber — KPI number that animates from previous to target.
 *
 * Pure presentation. The hook does no analytics — feature layer passes the
 * already-computed value, the component animates the visual transition.
 *
 * Use common formatters (`asPercent`, `asDuration`) or pass your own.
 */
interface AnimatedNumberProps {
  value: number;
  /** Optional pre-built formatter. Default identity (rounded to integer). */
  format?: Formatter;
  /** Decimal places to round to when using the default formatter. */
  precision?: number;
  /** Animation length. Default 600ms. */
  durationMs?: number;
  /** Optional trend chip rendered next to the number. */
  trend?: 'up' | 'down' | 'flat';
  /** Optional unit suffix (e.g. "ms", "%"). */
  suffix?: string;
  className?: string;
}

const trendClass = {
  up: 'text-feedback-success',
  down: 'text-feedback-error',
  flat: 'text-text-tertiary',
};

const trendGlyph = {
  up: '↑',
  down: '↓',
  flat: '→',
};

export function AnimatedNumber({
  value,
  format,
  precision = 0,
  durationMs,
  trend,
  suffix,
  className,
}: AnimatedNumberProps) {
  const animated = useCountUp(value, durationMs);
  const formatter = format ?? ((n) => n.toFixed(precision));
  const display = formatter(animated);

  return (
    <span className={cn('inline-flex items-baseline gap-1.5 tnum', className)}>
      <span className="text-text-primary font-semibold tabular-nums">{display}</span>
      {suffix && (
        <span className="text-caption text-text-secondary">{suffix}</span>
      )}
      {trend && (
        <span className={cn('text-caption font-medium', trendClass[trend])}>
          {trendGlyph[trend]}
        </span>
      )}
    </span>
  );
}

export const formatters = {
  identity,
  asPercent,
  asDuration,
};
