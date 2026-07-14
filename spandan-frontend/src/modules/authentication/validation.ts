import { loginSchema } from '@/common/validation/schemas/auth';
import type { LoginRequest } from './types';

export interface ValidationResult {
  ok: boolean;
  errors: Partial<Record<keyof LoginRequest, string>>;
}

export function validateLogin(input: LoginRequest): ValidationResult {
  const result = loginSchema.safeParse(input);
  if (result.success) {
    return { ok: true, errors: {} };
  }

  const errors: Partial<Record<keyof LoginRequest, string>> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof LoginRequest | undefined;
    if (field && (field === 'email' || field === 'password') && !errors[field]) {
      errors[field] = issue.message;
    }
  }

  return { ok: false, errors };
}

export function validateLoginForm(
  email: string,
  password: string,
): { valid: boolean; errors: { email?: string; password?: string } } {
  const result = validateLogin({ email, password });
  return {
    valid: result.ok,
    errors: {
      email: result.errors.email,
      password: result.errors.password,
    },
  };
}

export function mapAuthError(err: { code?: string; message?: string } | null | undefined): string {
  if (!err) return 'Something went wrong. Please try again.';
  const code = err.code ?? '';
  switch (code) {
    case 'INVALID_CREDENTIALS':
      return 'Email or password is incorrect.';
    case 'ACCOUNT_LOCKED':
      return 'This account is temporarily locked. Try again later or contact an administrator.';
    case 'ACCOUNT_DISABLED':
      return 'This account is disabled. Contact an administrator.';
    case 'TOKEN_EXPIRED':
    case 'TOKEN_REVOKED':
      return 'Your session has ended. Please sign in again.';
    case 'RATE_LIMITED':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'EMAIL_NOT_FOUND':
      return 'Email or password is incorrect.';
    case 'NETWORK':
      return "Can't reach the server. Check your connection and try again.";
    default:
      return err.message && err.message.length < 200
        ? err.message
        : 'Something went wrong. Please try again.';
  }
}
