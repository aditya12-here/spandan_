import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { authService } from './authService';
import { useAuthStore } from '../store';
import type { AuthResponse, LoginRequest, LogoutRequest } from '../types';

/**
 * useLoginMutation — sign in.
 *
 * On success: persists tokens to the auth store. Pass `rememberMe`
 * to set the local "remember email" flag.
 */
export function useLoginMutation() {
  const setSession = useAuthStore((s) => s.setSession);
  const setRememberMe = useAuthStore((s) => s.setRememberMe);
  return useMutation({
    mutationFn: (vars: LoginRequest & { rememberMe?: boolean }) =>
      authService.login(vars),
    onSuccess: (response: AuthResponse, variables) => {
      setSession(response);
      if (typeof variables.rememberMe === 'boolean') {
        setRememberMe(variables.rememberMe);
      }
    },
  });
}

/**
 * useLogoutMutation — invalidate tokens server-side and clear the store.
 *
 * On error: still clear the store. Logout is best-effort.
 */
export function useLogoutMutation() {
  const clear = useAuthStore((s) => s.clear);
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body?: Partial<LogoutRequest>) =>
      authService.logout({ refreshToken: body?.refreshToken ?? refreshToken ?? '' }),
    onSettled: () => {
      clear();
      qc.removeQueries({ queryKey: queryKeys.auth.all });
    },
  });
}