import { Outlet } from 'react-router-dom';
import { WorkspaceLoader } from './WorkspaceLoader';
import { WorkspaceLayout } from '@/core/layout/workspace-layout/WorkspaceLayout';
import { ErrorBoundary } from '@/core/layout/app-shell/ErrorBoundary';

/**
 * AdminWorkspace — root wrapper for /admin/* routes.
 */
export function AdminWorkspace() {
  return (
    <ErrorBoundary>
      <WorkspaceLoader>
        <WorkspaceLayout role="ADMIN" title="Admin">
          <Outlet />
        </WorkspaceLayout>
      </WorkspaceLoader>
    </ErrorBoundary>
  );
}