import type { ReactNode } from 'react';
import { Sparkles } from 'lucide-react';
import { Card, CardBody, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Badge } from '@/core/design-system/components/Badge';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * RecommendationCard — AI-generated recommendation.
 *
 * Used when the AI surfaces a suggestion. Visually distinct via the
 * `generation` accent and the Sparkles icon.
 */
export interface RecommendationCardProps {
  title: string;
  reason?: ReactNode;
  confidence?: number;
  source?: string;
  actions?: ReactNode;
  isLoading?: boolean;
  className?: string;
}

export function RecommendationCard({
  title,
  reason,
  confidence,
  source,
  actions,
  isLoading,
  className,
}: RecommendationCardProps) {
  return (
    <Card
      className={cn(
        'border-l-4 border-l-edu-generation',
        isLoading && 'animate-pulse',
        className,
      )}
    >
      <CardHeader>
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span
            className="h-8 w-8 rounded-full bg-edu-generation-bg text-edu-generation inline-flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-0.5">
              <p className="text-caption uppercase tracking-wide text-edu-generation font-semibold m-0">
                AI Recommendation
              </p>
              {source ? (
                <Badge variant="neutral" className="!py-0">
                  {source}
                </Badge>
              ) : null}
            </div>
            <CardTitle className="truncate">{title}</CardTitle>
          </div>
        </div>
      </CardHeader>
      {(reason || confidence !== undefined) && (
        <CardBody className="flex flex-col gap-3">
          {reason ? (
            <p className="text-body-sm text-text-secondary m-0">{reason}</p>
          ) : null}
          {confidence !== undefined ? (
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-caption text-text-tertiary m-0">Confidence</p>
                <p className="text-caption font-semibold text-text-primary tnum m-0">
                  {Math.round(confidence * 100)}%
                </p>
              </div>
              <div
                className="h-1.5 w-full bg-subtle rounded-full overflow-hidden"
                role="progressbar"
                aria-valuenow={Math.round(confidence * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Recommendation confidence"
              >
                <div
                  className="h-full bg-edu-generation transition-[width] duration-slow ease-standard"
                  style={{ width: `${Math.round(confidence * 100)}%` }}
                />
              </div>
            </div>
          ) : null}
          {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
        </CardBody>
      )}
    </Card>
  );
}