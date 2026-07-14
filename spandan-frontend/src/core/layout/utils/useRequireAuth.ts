import { useAuthStore, type SpandanRole } from '@/modules/authentication/store';

/**
 * useRequireAuth — hook variant of route guards.
 *
 * Returns the current user if authenticated, else null. Callers can decide
 * whether to redirect or render a placeholder.
 */
export function useRequireAuth(role?: SpandanRole): {
  user: ReturnType<typeof useAuthStore.getState>['user'];
  hasRole: boolean;
} {
  const user = useAuthStore((s) => s.user);
  return {
    user,
    hasRole: !!user && (role ? user.role === role : true),
  };
}