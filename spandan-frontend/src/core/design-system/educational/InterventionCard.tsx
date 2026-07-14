import type { ReactNode } from 'react';
import { Megaphone, ChevronRight } from 'lucide-react';
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from '@/core/design-system/components/Card';
import { Button } from '@/core/design-system/components/Button';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * InterventionCard — teacher-action recommendation.
 *
 * Used when the analytics engine surfaces a class-wide or student-specific
 * intervention ("Re-teach concept X", "Pair Y and Z", "Schedule discussion").
 *
 * Composes Card + Megaphone icon. Domain-meaningful — the icon signals
 * "this is something you should act on".
 */
export interface InterventionCardProps {
  title: string;
  description?: ReactNode;
  actionLabel: string;
  onAction: () => void;
  severity?: 'critical' | 'recommended' | 'optional';
  meta?: ReactNode;
  isLoading?: boolean;
  className?: string;
}

const severityClasses: Record<'critical' | 'recommended' | 'optional', string> = {
  critical: 'border-l-4 border-l-feedback-error',
  recommended: 'border-l-4 border-l-brand-primary',
  optional: 'border-l-4 border-l-border-default',
};

const severityIconClasses: Record<'critical' | 'recommended' | 'optional', string> = {
  critical: 'bg-feedback-error-bg text-feedback-error',
  recommended: 'bg-feedback-info-bg text-feedback-info',
  optional: 'bg-subtle text-text-secondary',
};

export function InterventionCard({
  title,
  description,
  actionLabel,
  onAction,
  severity = 'recommended',
  meta,
  isLoading,
  className,
}: InterventionCardProps) {
  return (
    <Card className={cn(severityClasses[severity], className)}>
      <CardHeader>
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span
            className={cn(
              'h-8 w-8 rounded-full inline-flex items-center justify-center shrink-0',
              severityIconClasses[severity],
            )}
            aria-hidden="true"
          >
            <Megaphone className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <CardTitle className="truncate">{title}</CardTitle>
            {meta ? (
              <CardDescription className="!mt-0.5">{meta}</CardDescription>
            ) : null}
          </div>
        </div>
        <Button
          variant={severity === 'critical' ? 'primary' : 'outline'}
          size="sm"
          onClick={onAction}
          loading={isLoading}
        >
          <span>{actionLabel}</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </CardHeader>
      {description ? (
        <CardBody>
          <p className="text-body-sm text-text-secondary m-0">{description}</p>
        </CardBody>
      ) : null}
    </Card>
  );
}