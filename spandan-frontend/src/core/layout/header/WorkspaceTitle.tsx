import { useAuthStore, type SpandanRole } from '@/modules/authentication/store';
import { WORKSPACE_META } from '../utils/workspaceMeta';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * WorkspaceTitle — header slot that shows the current role's title.
 *
 * Hidden when the user is not logged in (login flow uses AuthLayout,
 * not the AppShell).
 *
 * Mobile: shows just the role icon + "Workspace". Desktop: shows
 * the full title + description in muted text.
 */
interface WorkspaceTitleProps {
  className?: string;
  /** Override the role (used for tests or forced display). */
  role?: SpandanRole;
}

export function WorkspaceTitle({ className, role }: WorkspaceTitleProps) {
  const userRole = useAuthStore((s) => s.user?.role);
  const effective = role ?? userRole;
  if (!effective) return null;
  const meta = WORKSPACE_META[effective];

  return (
    <div className={cn('hidden md:flex flex-col min-w-0', className)}>
      <span className="text-caption uppercase tracking-wide text-text-tertiary leading-tight">
        Workspace
      </span>
      <span className="text-body-sm font-medium text-text-primary truncate">
        {meta.title}
      </span>
    </div>
  );
}