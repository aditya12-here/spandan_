import { Outlet } from 'react-router-dom';
import { WorkspaceLayout } from '@/core/layout/workspace-layout/WorkspaceLayout';
import { ErrorBoundary } from '@/core/layout/app-shell/ErrorBoundary';
import { useAuthStore } from '@/modules/authentication/store';

/**
 * SharedWorkspace — renders shared routes inside the current workspace layout.
 */
export function SharedWorkspace() {
  const role = useAuthStore((s) => s.user?.role);
  return (
    <ErrorBoundary>
      <WorkspaceLayout role={role ?? 'STUDENT'} title="Settings">
        <Outlet />
      </WorkspaceLayout>
    </ErrorBoundary>
  );
}