/**
 * StudentWorkspaceRoot — composition root for the student workspace.
 *
 * Composes the existing workspace primitives with student-specific
 * initialization:
 *   1. ErrorBoundary  (existing) with a workspace-scoped fallback.
 *   2. WorkspaceLoader (existing) — Suspense fallback.
 *   3. WorkspaceLayout role="STUDENT" (existing) — role-scoped layout.
 *   4. <StudentNotificationsBridge/> (this module) — STOMP bridge.
 *   5. <Outlet/> (React Router) — student feature pages.
 *
 * The notifications bridge runs as a side effect; rendering order is
 * depth-first so subscribers attach before children mount.
 *
 * Prefetch runs once on mount via `useEffect` (see `useStudentPrefetch`).
 */

import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';

import { ErrorBoundary } from '@/core/layout/app-shell/ErrorBoundary';
import { WorkspaceLoader } from '@/core/routing/workspaces/WorkspaceLoader';
import { WorkspaceLayout } from '@/core/layout/workspace-layout/WorkspaceLayout';

import { useStudentNotificationsBridge } from './hooks/useStudentNotificationsBridge';
import { useStudentPrefetch } from './hooks/useStudentPrefetch';
import { StudentWorkspaceErrorFallback } from './StudentWorkspaceErrorFallback';

export function StudentWorkspaceRoot() {
  // Mount the STOMP bridge. Returns void; side effects only.
  useStudentNotificationsBridge();

  // Trigger the warm-cache prefetch exactly once on mount.
  const { prefetch } = useStudentPrefetch();
  useEffect(() => {
    prefetch();
  }, [prefetch]);

  return (
    <ErrorBoundary fallback={<StudentWorkspaceErrorFallback />}>
      <WorkspaceLoader>
        <WorkspaceLayout role="STUDENT" title="Student">
          <Outlet />
        </WorkspaceLayout>
      </WorkspaceLoader>
    </ErrorBoundary>
  );
}

export default StudentWorkspaceRoot;
