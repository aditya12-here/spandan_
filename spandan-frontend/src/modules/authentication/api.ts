import { apiClient } from '@/core/api/client';
import { AUTH_ENDPOINTS } from './endpoints';
import type {
  LoginRequest,
  AuthResponse,
  AuthErrorResponse,
  RefreshTokenRequest,
  LogoutRequest,
  AuthUserDto,
} from './types';

/**
 * Auth-only API helpers. Reuse the shared apiClient (don't create a second axios).
 *
 * Per auth context.md "API Integration": these are the four endpoints the frontend
 * talks to. `/validate` is internal-only and the frontend never calls it.
 *
 * The 401 → refresh → retry dance lives in the apiClient interceptor (`src/app/apiClient.ts`)
 * via `refreshScheduler`. This module is intentionally thin.
 */

export async function login(body: LoginRequest): Promise<AuthResponse> {
  const res = await apiClient.post<AuthResponse>(AUTH_ENDPOINTS.login, body);
  return res.data;
}

export async function refresh(body: RefreshTokenRequest): Promise<AuthResponse> {
  const res = await apiClient.post<AuthResponse>(AUTH_ENDPOINTS.refresh, body);
  return res.data;
}

export async function logout(body: LogoutRequest): Promise<void> {
  await apiClient.post(AUTH_ENDPOINTS.logout, body);
}

export async function fetchProfile(): Promise<AuthUserDto> {
  const res = await apiClient.get<AuthUserDto>(AUTH_ENDPOINTS.me);
  return res.data;
}

/**
 * Extract a typed AuthErrorResponse from any axios error.
 * Falls back to a synthetic NETWORK error if the request never reached the server.
 */
export function toAuthError(err: unknown): AuthErrorResponse {
  const e = err as
    | { response?: { data?: AuthErrorResponse; status?: number }; code?: string; message?: string }
    | null;

  // No response — network failure.
  if (!e?.response) {
    return { code: 'NETWORK', message: e?.message ?? 'Network error' };
  }

  const status = e.response.status;
  const data = e.response.data;
  if (data && typeof data === 'object' && 'code' in data) return data;

  // Server returned non-structured error. Map status to a sensible code.
  if (status === 401) return { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect.' };
  if (status === 423) return { code: 'ACCOUNT_LOCKED', message: 'Account is locked.' };
  if (status === 403) return { code: 'ACCOUNT_DISABLED', message: 'Account is disabled.' };
  if (status === 429)
    return { code: 'RATE_LIMITED', message: 'Too many requests. Try again shortly.' };
  return { code: 'UNKNOWN', message: 'Something went wrong.' };
}