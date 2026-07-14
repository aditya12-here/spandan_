import type { ReactNode } from 'react';
import { cn } from '@/core/design-system/foundation/cn';
import { Card, CardBody, CardDescription } from '@/core/design-system/components/Card';
import { Skeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { AnimatedNumber } from '../number/AnimatedNumber';
import { formatters } from '../utils/formatters';
import type { ComparisonText, NumberFormatter, TrendDirection } from '../types/common';

/**
 * MetricCard — single labeled KPI tile.
 *
 * Composition pattern: composes the existing `Card` primitive + `AnimatedNumber`.
 * No new visual language — reuses Foundation tokens for color/spacing/typography.
 *
 * Variants:
 *   - `default` — value visible
 *   - `loading` — skeleton placeholder
 *   - `empty`   — muted invitation text
 *   - `error`   — error border + inline error text
 *
 * Trend direction (up/down/flat) is a semantic enum mapped to Foundation
 * feedback colors. The label and color pairing is enforced — never color alone.
 *
 * Accessibility:
 *   - `role="group"` + `aria-labelledby` (label) + `aria-describedby` (subtitle)
 *   - Trend is announced semantically: "up 12 percent, vs last session"
 *   - Loading state uses `aria-busy="true"`
 */

export type MetricCardVariant = 'default' | 'compact';

export interface MetricCardProps {
  /** Semantic label, e.g. "Accuracy", "Participation". */
  label: string;
  /** Numeric value — animated on mount and on change. */
  value?: number;
  /** Override the displayed value (when value is non-numeric, e.g. "—"). */
  displayValue?: ReactNode;
  /** How to format the value. Default: as integer. */
  format?: NumberFormatter;
  /** Optional unit suffix (e.g. "%", "ms"). */
  suffix?: string;
  /** Subtitle / supporting line below the value. */
  subtitle?: ReactNode;
  /** Comparison line, pre-computed by backend (e.g. "vs last session 79%"). */
  comparison?: ComparisonText;
  /** Trend direction. Drives the trend glyph and color. */
  trend?: TrendDirection;
  /** Icon (lucide-react instance). Renders top-right of the card. */
  icon?: ReactNode;
  /** Size variant — `compact` is smaller padding for dense grids. */
  variant?: MetricCardVariant;
  /** Visual state. Drives skeleton/empty/error rendering. */
  state?: 'default' | 'loading' | 'empty' | 'error';
  /** Error message (used when `state="error"`). */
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

export function MetricCard({
  label,
  value,
  displayValue,
  format = formatters.identity,
  suffix,
  subtitle,
  comparison,
  trend,
  icon,
  variant = 'default',
  state = 'default',
  errorMessage,
  className,
}: MetricCardProps) {
  const labelId = `metric-label-${label.replace(/\s+/g, '-').toLowerCase()}`;

  if (state === 'loading') {
    return (
      <Card
        className={cn(variant === 'compact' && 'p-4', className)}
        aria-busy="true"
        aria-labelledby={labelId}
      >
        <div className="flex items-start justify-between gap-4 mb-3">
          <Skeleton className="h-3 w-1/3" />
          {icon ? <Skeleton rounded="sm" className="h-4 w-4" /> : null}
        </div>
        <Skeleton className="h-9 w-2/3 mb-2" />
        <Skeleton className="h-3 w-3/4" />
      </Card>
    );
  }

  if (state === 'empty') {
    return (
      <Card
        className={cn(variant === 'compact' && 'p-4', className)}
        aria-labelledby={labelId}
      >
        <div className="flex items-start justify-between gap-4">
          <p
            id={labelId}
            className="text-caption text-text-tertiary font-medium m-0"
          >
            {label}
          </p>
          {icon ? (
            <span className="text-text-tertiary opacity-50" aria-hidden="true">
              {icon}
            </span>
          ) : null}
        </div>
        <div className="mt-3">
          <p className="text-body text-text-tertiary m-0">No data available</p>
          {subtitle ? (
            <p className="text-caption text-text-tertiary m-0 mt-1">{subtitle}</p>
          ) : null}
        </div>
      </Card>
    );
  }

  if (state === 'error') {
    return (
      <Card
        className={cn(
          'border-feedback-error border',
          variant === 'compact' && 'p-4',
          className,
        )}
        role="group"
        aria-labelledby={labelId}
      >
        <p
          id={labelId}
          className="text-caption font-medium text-feedback-error m-0"
        >
          {label}
        </p>
        <p className="text-body-sm text-feedback-error m-0 mt-2">
          {errorMessage ?? 'Could not load this metric.'}
        </p>
      </Card>
    );
  }

  const valueNode =
    displayValue !== undefined
      ? displayValue
      : typeof value === 'number'
        ? format(value)
        : '—';

  return (
    <Card
      className={cn(variant === 'compact' && 'p-4', className)}
      role="group"
      aria-labelledby={labelId}
    >
      <div className="flex items-start justify-between gap-4 mb-2">
        <p
          id={labelId}
          className="text-caption font-medium text-text-secondary uppercase tracking-wide m-0"
        >
          {label}
        </p>
        {icon ? (
          <span className="text-text-tertiary shrink-0" aria-hidden="true">
            {icon}
          </span>
        ) : null}
      </div>
      <CardBody className="!p-0">
        <div className="flex items-baseline gap-2">
          {typeof value === 'number' && displayValue === undefined ? (
            <AnimatedNumber value={value} format={format} suffix={suffix} />
          ) : (
            <span className="text-h1 font-semibold tnum text-text-primary">
              {valueNode}
              {suffix ? (
                <span className="text-h4 text-text-secondary font-normal ml-0.5">
                  {suffix}
                </span>
              ) : null}
            </span>
          )}
          {trend ? (
            <span
              className={cn(
                'inline-flex items-center gap-0.5 text-caption font-semibold',
                trendClasses[trend],
              )}
              aria-label={`Trend: ${trend}${comparison ? `, ${comparison}` : ''}`}
            >
              <span aria-hidden="true">{trendGlyph[trend]}</span>
              {comparison ? <span>{comparison}</span> : null}
            </span>
          ) : null}
        </div>
        {subtitle ? (
          <CardDescription className="!mt-1">{subtitle}</CardDescription>
        ) : null}
      </CardBody>
    </Card>
  );
}
