import type { ReactNode } from 'react';
import { Layers } from 'lucide-react';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * SectionCard — analytics/section summary.
 *
 * Used for: "Section 1 — Photosynthesis" cards on teacher analytics,
 * "Section 4" cards on student reports, course chapter cards on
 * learning-support screens.
 *
 * Composes `Card` + `Layers` icon. Domain-meaningful — the icon signals
 * "this is a section/chapter of content".
 */
export interface SectionCardProps {
  /** Section number / label, e.g. "Section 3". */
  index?: ReactNode;
  /** Section title. */
  title: string;
  /** Description / context. */
  description?: ReactNode;
  /** Optional meta line (e.g. "8 questions • 12 min"). */
  meta?: ReactNode;
  /** Optional icon override. Defaults to Layers. */
  icon?: ReactNode;
  /** Inline stats (e.g. accuracy, completion). */
  stats?: Array<{ label: string; value: ReactNode }>;
  /** Optional action. */
  action?: ReactNode;
  /** Visual state. */
  state?: 'default' | 'loading' | 'empty';
  className?: string;
}

export function SectionCard({
  index,
  title,
  description,
  meta,
  icon,
  stats,
  action,
  state = 'default',
  className,
}: SectionCardProps) {
  return (
    <Card
      className={cn(
        'border-l-4 border-l-edu-section',
        state === 'empty' && 'opacity-70',
        className,
      )}
    >
      <CardHeader>
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span
            className="h-8 w-8 rounded-md bg-edu-section-bg text-edu-section inline-flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            {icon ?? <Layers className="h-4 w-4" />}
          </span>
          <div className="min-w-0 flex-1">
            {index ? (
              <p className="text-caption uppercase tracking-wide text-text-tertiary m-0">
                {index}
              </p>
            ) : null}
            <CardTitle className="truncate">{title}</CardTitle>
            {description ? <CardDescription>{description}</CardDescription> : null}
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </CardHeader>
      {(meta || (stats && stats.length > 0)) && (
        <CardBody>
          {meta ? (
            <p className="text-body-sm text-text-secondary m-0 mb-3">{meta}</p>
          ) : null}
          {stats && stats.length > 0 ? (
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 m-0">
              {stats.map((stat, idx) => (
                <div key={idx}>
                  <dt className="text-caption text-text-tertiary uppercase tracking-wide m-0">
                    {stat.label}
                  </dt>
                  <dd className="text-h4 font-semibold text-text-primary tnum m-0 mt-0.5">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </CardBody>
      )}
    </Card>
  );
}