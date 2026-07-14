import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/modules/authentication/store';

/**
 * SessionGuard — checks token validity.
 *
 * If the user has a token but it's expired, this redirects to `/login`.
 * The 401 → refresh interceptor in `core/api/client.ts` is the primary
 * defense; this is a backstop.
 */
export function SessionGuard({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const isExpired = user?.accessTokenExpiresAt
    ? user.accessTokenExpiresAt < Date.now()
    : false;

  if (isExpired) {
    return <Navigate to="/login" replace state={{ from: 'session-expired' }} />;
  }
  return <>{children}</>;
}