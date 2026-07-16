import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';

import { ErrorBoundary } from '@/core/layout/app-shell/ErrorBoundary';
import { WorkspaceLoader } from '@/core/routing/workspaces/WorkspaceLoader';
import { WorkspaceLayout } from '@/core/layout/workspace-layout/WorkspaceLayout';

import { useTeacherNotificationsBridge } from './hooks/useTeacherNotificationsBridge';
import { useTeacherPrefetch } from './hooks/useTeacherPrefetch';
import { TeacherWorkspaceErrorFallback } from './TeacherWorkspaceErrorFallback';

export function TeacherWorkspaceRoot() {
  useTeacherNotificationsBridge();

  const { prefetch } = useTeacherPrefetch();
  useEffect(() => {
    prefetch();
  }, [prefetch]);

  return (
    <ErrorBoundary fallback={<TeacherWorkspaceErrorFallback />}>
      <WorkspaceLoader>
        <WorkspaceLayout role="TEACHER" title="Teacher">
          <Outlet />
        </WorkspaceLayout>
      </WorkspaceLoader>
    </ErrorBoundary>
  );
}

export default TeacherWorkspaceRoot;
