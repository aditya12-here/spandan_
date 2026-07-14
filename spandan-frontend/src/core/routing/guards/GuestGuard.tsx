import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/modules/authentication/store';
import { WORKSPACE_LANDING } from '@/core/layout/utils/workspaces';

/**
 * GuestGuard — only unauthenticated users.
 *
 * Logged-in users are sent to their workspace landing.
 * Anonymous users render children.
 */
export function GuestGuard({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user);
  if (user) return <Navigate to={WORKSPACE_LANDING[user.role]} replace />;
  return <>{children}</>;
}