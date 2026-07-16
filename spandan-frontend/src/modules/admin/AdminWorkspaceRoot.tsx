import { Outlet } from 'react-router-dom';
import { ErrorBoundary } from '@/core/layout/app-shell/ErrorBoundary';
import { WorkspaceLoader } from '@/core/routing/workspaces/WorkspaceLoader';
import { WorkspaceLayout } from '@/core/layout/workspace-layout/WorkspaceLayout';
import { useAdminNotificationsBridge } from './hooks/useAdminNotificationsBridge';
import { useAdminPrefetch } from './hooks/useAdminPrefetch';
import { AdminWorkspaceErrorFallback } from './AdminWorkspaceErrorFallback';

export function AdminWorkspaceRoot() {
  useAdminNotificationsBridge();
  useAdminPrefetch();

  return (
    <ErrorBoundary fallback={<AdminWorkspaceErrorFallback />}>
      <WorkspaceLoader>
        <WorkspaceLayout role="ADMIN" title="Admin">
          <Outlet />
        </WorkspaceLayout>
      </WorkspaceLoader>
    </ErrorBoundary>
  );
}

export default AdminWorkspaceRoot;