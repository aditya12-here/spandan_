import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * Skeleton — animated placeholder for content that's loading.
 *
 * Primitive: a soft-tinted block with a shimmer animation. All named shapes
 * (CardSkeleton, ListSkeleton, ProfileSkeleton, etc.) compose this primitive.
 *
 * Accessibility: place inside a parent with `aria-busy="true"`. The skeleton
 * blocks themselves are `aria-hidden` so screen readers ignore the placeholder
 * and announce the loading state via the parent's busy attribute.
 */

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Tailwind width/height utilities. E.g. `h-4 w-32`. */
  className?: string;
  /** Override the default rounded corners (`rounded-md`). */
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'full';
  /** Override the default block shape. Default `rounded-md`. */
  children?: ReactNode;
}

const roundedMap = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  full: 'rounded-full',
};

export function Skeleton({ className, rounded = 'md', children, ...rest }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'inline-block bg-subtle',
        'bg-[linear-gradient(90deg,var(--color-subtle)_0px,var(--color-canvas)_40px,var(--color-subtle)_80px)]',
        'bg-[length:200px_100%]',
        'animate-[shimmer_1.4s_ease-in-out_infinite]',
        roundedMap[rounded],
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

/** CardSkeleton — for Card-shape placeholders. */
export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'bg-surface border border-border-subtle rounded-lg p-5 flex flex-col gap-3',
        className,
      )}
    >
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-5/6" />
    </div>
  );
}

/** ListSkeleton — vertical list of skeleton rows. */
export function ListSkeleton({
  rows = 5,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <ul
      aria-hidden="true"
      className={cn('m-0 p-0 list-none flex flex-col gap-2', className)}
    >
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="flex items-center gap-3 px-3 py-2">
          <Skeleton rounded="full" className="h-8 w-8 shrink-0" />
          <div className="flex-1 flex flex-col gap-1.5">
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="h-6 w-16" />
        </li>
      ))}
    </ul>
  );
}

/** TableSkeleton — header row + N body rows. */
export function TableSkeleton({
  rows = 5,
  cols = 4,
  className,
}: {
  rows?: number;
  cols?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'bg-surface border border-border-subtle rounded-lg overflow-hidden',
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border-subtle bg-subtle/30">
        {Array.from({ length: cols }, (_, i) => (
          <Skeleton key={`h-${i}`} className="h-3 flex-1" />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }, (_, r) => (
        <div
          key={`r-${r}`}
          className="flex items-center gap-3 px-4 py-3 border-b border-border-subtle last:border-b-0"
        >
          {Array.from({ length: cols }, (_, c) => (
            <Skeleton key={`c-${r}-${c}`} className="h-3 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}

/** ChartSkeleton — large block with internal skeletons, for chart placeholders. */
export function ChartSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'bg-surface border border-border-subtle rounded-lg p-5 flex flex-col gap-4',
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-6 w-24" />
      </div>
      <Skeleton className="h-40 w-full" rounded="sm" />
      <div className="flex items-center gap-3">
        <Skeleton className="h-3 flex-1" />
        <Skeleton className="h-3 flex-1" />
        <Skeleton className="h-3 flex-1" />
      </div>
    </div>
  );
}

/** ProfileSkeleton — avatar + 2 lines. */
export function ProfileSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('flex items-center gap-3', className)}
    >
      <Skeleton rounded="full" className="h-10 w-10 shrink-0" />
      <div className="flex-1 flex flex-col gap-2">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}

/** DashboardSkeleton — header + 4 metric cards + 1 chart row. */
export function DashboardSkeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('flex flex-col gap-6', className)}>
      <div className="flex items-center justify-between">
        <Skeleton className="h-7 w-1/3" />
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }, (_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
      <ChartSkeleton />
    </div>
  );
}