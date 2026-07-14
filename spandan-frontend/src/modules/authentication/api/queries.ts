import { useQuery } from '@tanstack/react-query';
import { authService } from './authService';
import { useAuthStore } from '../store';

/**
 * useProfile — current authenticated user's profile.
 */
export function useProfile(options?: { enabled?: boolean }) {
  const userId = useAuthStore((s) => s.user?.userId);
  return useQuery({
    queryKey: ['auth', 'profile', userId],
    queryFn: ({ signal }) => authService.me(signal),
    enabled: (options?.enabled ?? true) && !!userId,
    staleTime: 5 * 60 * 1000,
  });
}