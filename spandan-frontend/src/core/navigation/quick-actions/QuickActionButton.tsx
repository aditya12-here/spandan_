import type { ReactNode } from 'react';
import { cn } from '@/core/design-system/foundation/cn';
import type { SpandanRole } from '@/modules/authentication/store';
import { isVisibleTo } from '../utils/permissionHelpers';

export interface QuickAction {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  roles?: SpandanRole[];
  onClick?: () => void;
}

interface QuickActionButtonProps {
  action: QuickAction;
  role: SpandanRole | null;
  className?: string;
}

export function QuickActionButton({
  action,
  role,
  className,
}: QuickActionButtonProps) {
  if (!isVisibleTo(action, role)) return null;

  return (
    <button
      type="button"
      onClick={action.onClick}
      className={cn(
        'inline-flex items-center gap-2 h-9 px-3 rounded-md',
        'bg-surface border border-border-subtle text-text-primary text-body-sm',
        'hover:bg-subtle transition-colors duration-fast',
        className,
      )}
    >
      {action.icon ? (
        <span className="h-4 w-4 text-text-secondary" aria-hidden="true">
          {action.icon}
        </span>
      ) : null}
      <span>{action.label}</span>
    </button>
  );
}

interface QuickActionListProps {
  actions: QuickAction[];
  role: SpandanRole | null;
  className?: string;
}

export function QuickActionList({
  actions,
  role,
  className,
}: QuickActionListProps) {
  const visible = actions.filter((a) => isVisibleTo(a, role));
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {visible.map((a) => (
        <QuickActionButton key={a.id} action={a} role={role} />
      ))}
      {visible.length === 0 ? (
        <p className="text-caption text-text-tertiary m-0">
          No actions available for your role.
        </p>
      ) : null}
    </div>
  );
}