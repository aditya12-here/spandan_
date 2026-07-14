import type { ReactNode } from 'react';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * SectionHeader — header for a major section of a page.
 *
 * Inside `PageLayout`, each major block can start with a SectionHeader
 * to keep vertical rhythm consistent. Less verbose than a second
 * PageLayout.
 */
interface SectionHeaderProps {
  title: string;
  description?: ReactNode;
  /** Optional meta line. */
  meta?: ReactNode;
  /** Optional actions slot (e.g. a button row). */
  actions?: ReactNode;
  /** Visual size. Default 'md'. */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'mb-3',
  md: 'mb-4',
  lg: 'mb-6',
};

const titleSizeClasses = {
  sm: 'text-h5',
  md: 'text-h4',
  lg: 'text-h3',
};

export function SectionHeader({
  title,
  description,
  meta,
  actions,
  size = 'md',
  className,
}: SectionHeaderProps) {
  return (
    <header
      className={cn(
        'flex items-start justify-between gap-4',
        sizeClasses[size],
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <h2
          className={cn(
            'font-semibold text-text-primary m-0',
            titleSizeClasses[size],
          )}
        >
          {title}
        </h2>
        {description ? (
          <p className="text-body-sm text-text-secondary m-0 mt-1">{description}</p>
        ) : null}
        {meta ? (
          <p className="text-caption text-text-tertiary m-0 mt-1">{meta}</p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2 shrink-0">{actions}</div> : null}
    </header>
  );
}