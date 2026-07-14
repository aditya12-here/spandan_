import { Outlet } from 'react-router-dom';
import { WorkspaceLoader } from './WorkspaceLoader';
import { WorkspaceLayout } from '@/core/layout/workspace-layout/WorkspaceLayout';
import { ErrorBoundary } from '@/core/layout/app-shell/ErrorBoundary';

/**
 * TeacherWorkspace — root wrapper for /teacher/* routes.
 */
export function TeacherWorkspace() {
  return (
    <ErrorBoundary>
      <WorkspaceLoader>
        <WorkspaceLayout role="TEACHER" title="Teacher">
          <Outlet />
        </WorkspaceLayout>
      </WorkspaceLoader>
    </ErrorBoundary>
  );
}