import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../store';
import { fetchProfile } from '../api';

/**
 * useProfile — GET /api/v1/auth/me.
 */
export function useProfile() {
  const userId = useAuthStore((s) => s.user?.userId);
  return useQuery({
    queryKey: ['auth', 'profile', userId],
    queryFn: fetchProfile,
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
  });
}