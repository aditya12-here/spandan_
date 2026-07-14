import { useState, type ReactNode } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/core/design-system/foundation/cn';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Skeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { StatusBadge, type StatusValue } from '../status/StatusBadge';

/**
 * SummaryCard — composite info card with title, status, optional actions,
 * inline metrics, and an expandable detail section.
 *
 * Used for Session Summary, Section Summary, Student Summary, Homework
 * Summary, Evaluation Summary, and Intervention Summary.
 *
 * Layout:
 *   - Header: icon + title + status badge + optional actions
 *   - Body: meta line + inline metrics row
 *   - Footer (optional): expandable details panel
 *
 * The expandable behaviour:
 *   - Click header or chevron toggles expansion
 *   - `aria-expanded` toggle on the heading
 *   - Keyboard: Enter/Space toggles, focus stays on header
 *
 * Accessibility:
 *   - `<article>` semantic
 *   - Status announced via StatusBadge's aria-label
 *   - Expand state announced via aria-expanded
 *   - Live regions for meta updates during live sessions
 */

export interface InlineMetric {
  /** Short label, e.g. "Accuracy". */
  label: string;
  /** Pre-formatted value, e.g. "87%". Backend computes the number. */
  value: ReactNode;
  /** Optional semantic status for color treatment. */
  status?: StatusValue;
}

export interface SummaryCardProps {
  /** Title (e.g. session title, section name). */
  title: string;
  /** Optional description / subtitle line. */
  description?: ReactNode;
  /** Icon (lucide-react instance) at the start of the header. */
  icon?: ReactNode;
  /** Semantic status rendered as a badge in the header. */
  status?: StatusValue;
  /** Meta line (e.g. "32 students • 12 questions • 18 min remaining"). */
  meta?: ReactNode;
  /** Inline metric row — small KPI tiles inside the card. */
  inlineMetrics?: InlineMetric[];
  /** Optional footer actions (buttons / menu). */
  actions?: ReactNode;
  /** When provided, the card body becomes expandable. */
  details?: ReactNode;
  /** Default open state for the expandable details. */
  defaultExpanded?: boolean;
  /** Visual state. */
  state?: 'default' | 'loading' | 'empty' | 'error';
  errorMessage?: string;
  className?: string;
}

export function SummaryCard({
  title,
  description,
  icon,
  status,
  meta,
  inlineMetrics,
  actions,
  details,
  defaultExpanded = false,
  state = 'default',
  errorMessage,
  className,
}: SummaryCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const expandable = details !== undefined;
  const detailsId = `summary-details-${title.replace(/\s+/g, '-').toLowerCase().slice(0, 24)}`;

  if (state === 'loading') {
    return (
      <Card className={className} aria-busy="true">
        <CardHeader>
          <div className="flex items-center gap-3 flex-1">
            {icon ? <Skeleton rounded="sm" className="h-5 w-5" /> : null}
            <div className="flex-1">
              <Skeleton className="h-4 w-2/3 mb-2" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <Skeleton className="h-5 w-20" />
        </CardHeader>
        <CardBody>
          <Skeleton className="h-3 w-full mb-3" />
          <div className="grid grid-cols-3 gap-3">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        </CardBody>
      </Card>
    );
  }

  if (state === 'empty') {
    return (
      <Card className={className}>
        <CardHeader>
          <div className="flex items-center gap-3 flex-1">
            {icon ? (
              <span className="text-text-tertiary opacity-50" aria-hidden="true">
                {icon}
              </span>
            ) : null}
            <div className="min-w-0">
              <CardTitle>{title}</CardTitle>
              {description ? <CardDescription>{description}</CardDescription> : null}
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <p className="text-body-sm text-text-tertiary m-0">No data available.</p>
        </CardBody>
      </Card>
    );
  }

  if (state === 'error') {
    return (
      <Card className={cn('border border-feedback-error', className)} role="alert">
        <CardHeader>
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {icon ? <span className="text-feedback-error" aria-hidden="true">{icon}</span> : null}
            <div className="min-w-0">
              <CardTitle className="!text-feedback-error">{title}</CardTitle>
              {description ? <CardDescription>{description}</CardDescription> : null}
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <p className="text-body-sm text-feedback-error m-0">
            {errorMessage ?? 'Could not load this summary.'}
          </p>
        </CardBody>
      </Card>
    );
  }

  const handleToggle = () => {
    if (expandable) setExpanded((v) => !v);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (!expandable) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleToggle();
    }
  };

  const Chevron = expanded ? ChevronDown : ChevronRight;

  return (
    <article className={cn('bg-surface border border-border-subtle rounded-lg', className)}>
      <div
        className={cn(
          'p-5',
          expandable && 'cursor-pointer select-none',
        )}
        role={expandable ? 'button' : undefined}
        tabIndex={expandable ? 0 : undefined}
        aria-expanded={expandable ? expanded : undefined}
        aria-controls={expandable ? detailsId : undefined}
        onClick={handleToggle}
        onKeyDown={handleKey}
      >
        <CardHeader className="!mb-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {expandable ? (
              <Chevron className="h-4 w-4 text-text-tertiary shrink-0" aria-hidden="true" />
            ) : icon ? (
              <span className="text-text-tertiary shrink-0" aria-hidden="true">{icon}</span>
            ) : null}
            <div className="min-w-0 flex-1">
              <CardTitle className="truncate">{title}</CardTitle>
              {description ? (
                <CardDescription className="truncate">{description}</CardDescription>
              ) : null}
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {status ? <StatusBadge status={status} /> : null}
            {actions ? (
              <div
                className="flex items-center gap-2"
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
              >
                {actions}
              </div>
            ) : null}
          </div>
        </CardHeader>

        {meta ? (
          <p className="text-body-sm text-text-secondary m-0 mb-4">{meta}</p>
        ) : null}

        {inlineMetrics && inlineMetrics.length > 0 ? (
          <div
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
            role="group"
            aria-label="Inline metrics"
          >
            {inlineMetrics.map((metric, idx) => (
              <div
                key={idx}
                className="bg-subtle rounded-md p-3"
              >
                <p className="text-caption text-text-tertiary uppercase tracking-wide m-0">
                  {metric.label}
                </p>
                <p
                  className={cn(
                    'text-h4 font-semibold text-text-primary tnum m-0 mt-1',
                    metric.status === 'correct' && 'text-feedback-success',
                    metric.status === 'incorrect' && 'text-feedback-error',
                    metric.status === 'warning' && 'text-feedback-warning',
                  )}
                >
                  {metric.value}
                </p>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {expandable && expanded ? (
        <div
          id={detailsId}
          className="border-t border-border-subtle px-5 py-4 animate-in slide-in-from-top-2 duration-base"
        >
          {details}
        </div>
      ) : null}
    </article>
  );
}