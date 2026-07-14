/**
 * useCurrentUser — re-export of the auth-store convenience hook.
 */
import { useAuthStore } from '@/core/state/stores/authStore';

export function useCurrentUser() {
  return useAuthStore((s) => s.user);
}