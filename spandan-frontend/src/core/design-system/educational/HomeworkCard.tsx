import type { ReactNode } from 'react';
import { BookOpen, Clock, FileCheck } from 'lucide-react';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Badge } from '@/core/design-system/components/Badge';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * HomeworkCard — assignment card for Student and Teacher workspaces.
 */
export type HomeworkStatus =
  | 'not-started'
  | 'in-progress'
  | 'submitted'
  | 'graded'
  | 'overdue';

export interface HomeworkCardProps {
  title: string;
  description?: ReactNode;
  subject?: string;
  dueAt?: ReactNode;
  estimatedTime?: ReactNode;
  status?: HomeworkStatus;
  progress?: number;
  action?: ReactNode;
  className?: string;
}

type BadgeVariant = 'neutral' | 'brand' | 'success' | 'warning' | 'error';

const statusConfig: Record<HomeworkStatus, { label: string; variant: BadgeVariant }> = {
  'not-started': { label: 'Not started', variant: 'neutral' },
  'in-progress': { label: 'In progress', variant: 'brand' },
  submitted: { label: 'Submitted', variant: 'brand' },
  graded: { label: 'Graded', variant: 'success' },
  overdue: { label: 'Overdue', variant: 'error' },
};

export function HomeworkCard({
  title,
  description,
  subject,
  dueAt,
  estimatedTime,
  status = 'not-started',
  progress,
  action,
  className,
}: HomeworkCardProps) {
  const cfg = statusConfig[status];
  return (
    <Card className={cn('border-l-4 border-l-edu-learning', className)}>
      <CardHeader>
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <span
            className="h-8 w-8 rounded-md bg-edu-learning-bg text-edu-learning inline-flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <BookOpen className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-0.5">
              {subject ? (
                <Badge variant="neutral" className="!py-0">
                  {subject}
                </Badge>
              ) : null}
              <Badge variant={cfg.variant} className="!py-0">
                {cfg.label}
              </Badge>
            </div>
            <CardTitle className="truncate">{title}</CardTitle>
            {description ? <CardDescription>{description}</CardDescription> : null}
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </CardHeader>
      {(dueAt || estimatedTime || progress !== undefined) && (
        <CardBody className="flex flex-col gap-3">
          <div className="flex items-center gap-4 text-body-sm text-text-secondary">
            {dueAt ? (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Due {dueAt}
              </span>
            ) : null}
            {estimatedTime ? (
              <span className="inline-flex items-center gap-1.5">
                <FileCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {estimatedTime}
              </span>
            ) : null}
          </div>
          {progress !== undefined ? (
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-caption text-text-tertiary">Progress</span>
                <span className="text-caption font-semibold text-text-primary tnum">
                  {Math.round(progress)}%
                </span>
              </div>
              <div
                className="h-1.5 w-full bg-subtle rounded-full overflow-hidden"
                role="progressbar"
                aria-valuenow={Math.round(progress)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${title} progress`}
              >
                <div
                  className="h-full bg-edu-learning transition-[width] duration-slow ease-standard"
                  style={{ width: `${Math.round(progress)}%` }}
                />
              </div>
            </div>
          ) : null}
        </CardBody>
      )}
    </Card>
  );
}