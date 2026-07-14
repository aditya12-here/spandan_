import { Outlet } from 'react-router-dom';
import { WorkspaceLoader } from './WorkspaceLoader';
import { WorkspaceLayout } from '@/core/layout/workspace-layout/WorkspaceLayout';
import { ErrorBoundary } from '@/core/layout/app-shell/ErrorBoundary';

/**
 * StudentWorkspace — root wrapper for /student/* routes.
 *
 * Composes: Suspense → ErrorBoundary → WorkspaceLayout → Outlet.
 */
export function StudentWorkspace() {
  return (
    <ErrorBoundary>
      <WorkspaceLoader>
        <WorkspaceLayout role="STUDENT" title="Student">
          <Outlet />
        </WorkspaceLayout>
      </WorkspaceLoader>
    </ErrorBoundary>
  );
}