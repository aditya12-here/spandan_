import { useAuthStore } from '@/core/state/stores/authStore';
import type { SpandanRole } from '../models';

export function useRole(): SpandanRole | null {
  const user = useAuthStore((s) => s.user);
  return user?.role ?? null;
}

export function useIsRole(role: SpandanRole): boolean {
  const userRole = useRole();
  return userRole === role;
}
