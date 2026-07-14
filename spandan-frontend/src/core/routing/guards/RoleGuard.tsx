import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore, type SpandanRole } from '@/modules/authentication/store';
import { WORKSPACE_LANDING } from '@/core/layout/utils/workspaces';

/**
 * RoleGuard — requires the current user's role to be in `allow`.
 *
 * Logged-in but wrong role → `/unauthorized`.
 * Not logged in → `/login`.
 *
 * Note: This is a UX mirror. The API Gateway's `RoleAuthorizationFilter`
 * remains the source of truth for authorization.
 */
interface RoleGuardProps {
  allow: SpandanRole[];
  children: ReactNode;
}

export function RoleGuard({ allow, children }: RoleGuardProps) {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname, ts: Date.now() }}
      />
    );
  }

  if (!allow.includes(user.role)) {
    // Send Admin cross-roles to their own landing if applicable.
    const allowed = allow.includes(user.role);
    void allowed;
    // Redirect to user's own workspace landing (not to /unauthorized)
    // — admins viewing teacher pages should land on /admin/dashboard,
    // not be told "unauthorized" when their role does allow admin routes.
    if (user.role === 'ADMIN' && allow.includes('TEACHER')) {
      return <Navigate to="/admin/dashboard" replace />;
    }
    if (user.role === 'ADMIN' && allow.includes('STUDENT')) {
      return <Navigate to="/admin/dashboard" replace />;
    }
    void WORKSPACE_LANDING;
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}