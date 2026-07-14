import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store';
import { logout } from '../api';

interface UseLogoutResult {
  logout: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

/**
 * useLogout — sign out the current user.
 *
 * Calls /api/v1/auth/logout (best-effort — failure still clears local state),
 * clears the auth store, redirects to /login.
 */
export function useLogout(): UseLogoutResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const clear = useAuthStore((s) => s.clear);
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const navigate = useNavigate();

  const handleLogout = async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      if (refreshToken) {
        await logout({ refreshToken }).catch(() => {
          /* best-effort */
        });
      }
    } finally {
      clear();
      setIsLoading(false);
      navigate('/login', { replace: true });
    }
  };

  return { logout: handleLogout, isLoading, error };
}