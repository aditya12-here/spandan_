import type { ReactNode } from 'react';
import { useAuthStore, type SpandanRole } from '@/modules/authentication/store';

interface WorkspaceLayoutProps {
  role: SpandanRole;
  title: string;
  children: ReactNode;
}

/**
 * WorkspaceLayout — role-scoped wrapper.
 *
 * Renders workspace content filtered by role. The role guard is the parent
 * route's responsibility (`<RoleRouteGuard>`); this layout assumes the
 * user is already authorized.
 */
export function WorkspaceLayout({ role, title, children }: WorkspaceLayoutProps) {
  const user = useAuthStore((s) => s.user);

  // Defense in depth: even if the route guard passed, verify the role here.
  if (!user || user.role !== role) {
    return (
      <main className="p-8">
        <p className="text-body text-text-secondary">
          You are not authorized to view this workspace.
        </p>
      </main>
    );
  }

  return (
    <section aria-label={`${title} workspace`}>
      {children}
    </section>
  );
}