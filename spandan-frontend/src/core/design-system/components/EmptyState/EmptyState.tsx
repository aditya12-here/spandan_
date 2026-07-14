import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * EmptyState — when a screen has no data.
 *
 * Per the Foundation doc: "invitations, not apologies." The `title` should
 * invite action ("Start your first session"), `description` should explain how,
 * and `action` should be the obvious next step.
 *
 * Pure presentation. The feature layer provides the copy and the action handler.
 */

interface EmptyStateProps {
  /** Big-ish heading that invites an action. */
  title: string;
  /** Supporting sentence. Optional. */
  description?: string;
  /** Single primary action (typically a Button). Optional. */
  action?: ReactNode;
  /** Icon — defaults to Inbox. */
  icon?: ReactNode;
  /** When true, takes the full available height (used inside data containers). */
  fillHeight?: boolean;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  fillHeight = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center',
        'gap-3 px-6 py-12',
        fillHeight && 'min-h-[400px]',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="h-12 w-12 rounded-full bg-subtle text-text-tertiary inline-flex items-center justify-center"
      >
        {icon ?? <Inbox className="h-6 w-6" />}
      </div>
      <h3 className="text-h4 font-semibold text-text-primary m-0 max-w-md">{title}</h3>
      {description && (
        <p className="text-body-sm text-text-secondary m-0 max-w-md">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/**
 * Variant for inline empty states (e.g. "no results" inside a filtered list).
 * Tighter padding, smaller icon.
 */
export function InlineEmptyState({
  title,
  description,
  className,
}: {
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center text-center gap-1.5 py-8 px-4', className)}>
      <p className="text-body-sm font-medium text-text-primary m-0">{title}</p>
      {description && (
        <p className="text-caption text-text-secondary m-0">{description}</p>
      )}
    </div>
  );
}