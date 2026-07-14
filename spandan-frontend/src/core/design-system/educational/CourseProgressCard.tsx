import type { ReactNode } from 'react';
import { GraduationCap } from 'lucide-react';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * CourseProgressCard — overall course progress composite.
 *
 * Used at the top of Student "My Course" pages and Teacher course-detail
 * overviews. Shows overall completion, current section, and stats.
 */
export interface CourseProgressCardProps {
  course: string;
  code?: string;
  progress: number;
  currentSection?: ReactNode;
  stats?: Array<{ label: string; value: ReactNode }>;
  meta?: ReactNode;
  className?: string;
}

export function CourseProgressCard({
  course,
  code,
  progress,
  currentSection,
  stats,
  meta,
  className,
}: CourseProgressCardProps) {
  const clamped = Math.max(0, Math.min(100, progress));
  return (
    <Card
      className={cn(
        'bg-gradient-to-br from-surface to-edu-section-bg/30 border-edu-section/40',
        className,
      )}
    >
      <CardHeader>
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span
            className="h-10 w-10 rounded-md bg-edu-section text-text-inverse inline-flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <GraduationCap className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            {code ? (
              <p className="text-caption uppercase tracking-wide text-text-tertiary m-0">
                {code}
              </p>
            ) : null}
            <CardTitle className="truncate">{course}</CardTitle>
            {meta ? <CardDescription>{meta}</CardDescription> : null}
          </div>
        </div>
        <div className="text-right shrink-0">
          <p
            className="text-h1 font-bold text-text-primary tnum leading-none m-0"
            aria-live="polite"
          >
            {Math.round(clamped)}%
          </p>
          <p className="text-caption text-text-tertiary m-0 mt-1">Complete</p>
        </div>
      </CardHeader>
      <CardBody className="flex flex-col gap-4">
        <div
          className="h-2 w-full bg-subtle rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={Math.round(clamped)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${course} overall progress`}
        >
          <div
            className="h-full bg-edu-section transition-[width] duration-slow ease-standard"
            style={{ width: `${clamped}%` }}
          />
        </div>

        {currentSection ? (
          <p className="text-body-sm text-text-secondary m-0">
            <span className="text-text-tertiary">Currently: </span>
            <span className="font-medium text-text-primary">{currentSection}</span>
          </p>
        ) : null}

        {stats && stats.length > 0 ? (
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 m-0">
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
    </Card>
  );
}