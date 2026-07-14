import type { ReactNode } from 'react';
import { cn } from '@/core/design-system/foundation/cn';
import { Card } from '@/core/design-system/components/Card';
import { Skeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { AnimatedNumber, formatters } from '../number/AnimatedNumber';
import type { ComparisonText, NumberFormatter, TrendDirection } from '../types/common';

/**
 * StatisticCard — hero-level numeric display for top-of-dashboard metrics.
 *
 * Distinct from MetricCard in that the value is the entire purpose: large,
 * centered typography, optional supporting description. Used for 3-5 hero
 * numbers per dashboard (e.g. "Total Students", "Active Sessions").
 *
 * Tabular numerals (`tabular-nums`) ensure the value doesn't shift widths
 * during realtime updates — visually stable when the number changes.
 *
 * Accessibility:
 *   - `role="region"` + `aria-label`
 *   - Heading level honored via the `as` prop (defaults to h2)
 *   - Trend announced semantically when present
 *   - `aria-live="polite"` on the value so updates are announced
 */

export interface StatisticCardProps {
  /** Visible label / heading. */
  label: string;
  /** Numeric value. */
  value: number;
  /** Number formatter. Default: identity (string). */
  format?: NumberFormatter;
  /** Unit suffix (e.g. "students", "%"). */
  unit?: ReactNode;
  /** Supporting description below the number. */
  description?: ReactNode;
  /** Trend direction. */
  trend?: TrendDirection;
  /** Comparison line, pre-computed by backend. */
  comparison?: ComparisonText;
  /** Optional icon, rendered top-right. */
  icon?: ReactNode;
  /** Heading level for semantic correctness. Default h2. */
  as?: 'h1' | 'h2' | 'h3';
  /** Visual state. */
  state?: 'default' | 'loading' | 'empty' | 'error';
  errorMessage?: string;
  className?: string;
}

const trendGlyph: Record<TrendDirection, string> = {
  up: '↑',
  down: '↓',
  flat: '→',
};

const trendClasses: Record<TrendDirection, string> = {
  up: 'text-feedback-success',
  down: 'text-feedback-error',
  flat: 'text-text-tertiary',
};

export function StatisticCard({
  label,
  value,
  format = formatters.identity,
  unit,
  description,
  trend,
  comparison,
  icon,
  as: Heading = 'h2',
  state = 'default',
  errorMessage,
  className,
}: StatisticCardProps) {
  if (state === 'loading') {
    return (
      <Card className={cn('text-center p-6', className)} aria-busy="true">
        <Skeleton className="h-3 w-1/2 mx-auto mb-4" />
        <Skeleton className="h-12 w-2/3 mx-auto mb-2" />
        <Skeleton className="h-3 w-3/4 mx-auto" />
      </Card>
    );
  }

  if (state === 'empty') {
    return (
      <Card className={cn('text-center p-6', className)}>
        <p className="text-caption font-medium text-text-tertiary uppercase tracking-wide m-0 mb-3">
          {label}
        </p>
        <p className="text-h3 text-text-tertiary m-0">No data</p>
        {description ? (
          <p className="text-caption text-text-tertiary m-0 mt-2">{description}</p>
        ) : null}
      </Card>
    );
  }

  if (state === 'error') {
    return (
      <Card className={cn('text-center p-6 border border-feedback-error', className)}>
        <p className="text-caption font-medium text-feedback-error uppercase tracking-wide m-0 mb-3">
          {label}
        </p>
        <p className="text-body-sm text-feedback-error m-0">
          {errorMessage ?? 'Could not load this statistic.'}
        </p>
      </Card>
    );
  }

  const HeadingTag = Heading as 'h1' | 'h2' | 'h3';

  return (
    <Card
      className={cn('text-center p-6', className)}
      role="region"
      aria-label={`${label} statistic`}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <p className="text-caption font-medium text-text-secondary uppercase tracking-wide m-0 flex-1 text-left">
          {label}
        </p>
        {icon ? (
          <span className="text-text-tertiary" aria-hidden="true">
            {icon}
          </span>
        ) : null}
      </div>

      <HeadingTag className="text-display-2 font-bold text-text-primary m-0 tnum tabular-nums leading-none">
        <span aria-live="polite" aria-atomic="true">
          <AnimatedNumber value={value} format={format} className="!gap-0" />
        </span>
        {unit ? (
          <span className="text-h4 font-normal text-text-secondary ml-1.5">
            {unit}
          </span>
        ) : null}
      </HeadingTag>

      {description ? (
        <p className="text-body-sm text-text-secondary m-0 mt-3">{description}</p>
      ) : null}

      {trend ? (
        <div className="mt-4 flex items-center justify-center gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1 text-body-sm font-semibold',
              trendClasses[trend],
            )}
            aria-label={`Trend: ${trend}${comparison ? `, ${comparison}` : ''}`}
          >
            <span aria-hidden="true">{trendGlyph[trend]}</span>
            <span>{comparison ?? trend}</span>
          </span>
        </div>
      ) : null}
    </Card>
  );
}
