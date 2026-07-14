import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/modules/authentication/store';
import { safeRedirectPath } from '../utils/redirectSafety';

/**
 * AuthGuard — requires an authenticated user.
 *
 * Decision D-6: AuthGuard is one of six composed guards. Used inside
 * `GuardComposer` or wrapped directly around a route element.
 */
interface AuthGuardProps {
  children: ReactNode;
  redirectTo?: string;
}

export function AuthGuard({ children, redirectTo = '/login' }: AuthGuardProps) {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();

  if (!user) {
    const safe = safeRedirectPath(location.pathname + location.search, null);
    return (
      <Navigate
        to={redirectTo}
        replace
        state={{ from: safe ?? '/', ts: Date.now() }}
      />
    );
  }
  return <>{children}</>;
}