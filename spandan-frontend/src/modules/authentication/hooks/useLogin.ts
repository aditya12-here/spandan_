import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, type SpandanRole } from '../store';
import { login, toAuthError } from '../api';
import { validateLoginForm } from '../validation';
import { WORKSPACE_LANDING } from '@/core/layout/utils/workspaces';

interface UseLoginResult {
  submit: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  isLoading: boolean;
  error: string | null;
  fieldErrors: { email?: string; password?: string };
}

const ROLE_LANDING: Record<SpandanRole, string> = WORKSPACE_LANDING;

/**
 * useLogin — submit login form.
 *
 * Validates client-side, then calls the backend. On success, navigates to
 * the role's workspace landing. On failure, returns a typed error.
 */
export function useLogin(): UseLoginResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const setSession = useAuthStore((s) => s.setSession);
  const setRememberMe = useAuthStore((s) => s.setRememberMe);
  const navigate = useNavigate();

  const submit = async (
    email: string,
    password: string,
    rememberMe: boolean,
  ): Promise<void> => {
    setError(null);
    setFieldErrors({});

    const validation = validateLoginForm(email, password);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setIsLoading(true);
    try {
      const response = await login({ email, password });
      setSession(response);
      setRememberMe(rememberMe);
      const landing = ROLE_LANDING[response.user.role] ?? '/';
      navigate(landing, { replace: true });
    } catch (err) {
      const authErr = toAuthError(err);
      setError(authErr.message);
    } finally {
      setIsLoading(false);
    }
  };

  return { submit, isLoading, error, fieldErrors };
}