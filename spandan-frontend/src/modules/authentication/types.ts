/**
 * Auth types — match `spandan-auth-service` DTOs exactly.
 *
 * Reference: spandan-auth-service/src/main/java/com/spandan/auth/presentation/dto/...
 *
 * Per the auth context.md "Backend contract" section, these shapes are the
 * source of truth and must NOT diverge from the backend.
 */

import type { SpandanRole } from './store';

export type { SpandanRole };

/** Login request body. Backend: LoginRequest(email, password) — both @NotBlank. */
export interface LoginRequest {
  email: string;
  password: string;
}

/** Refresh request body. Backend: RefreshTokenRequest(refreshToken). */
export interface RefreshTokenRequest {
  refreshToken: string;
}

/** Logout request body. */
export interface LogoutRequest {
  refreshToken?: string;
}

export interface AuthUserDto {
  id: string;
  fullName: string;
  email: string;
  role: SpandanRole;
  lastLoginAt?: string;
}

/**
 * AuthResponse from backend.
 * `tokenType` is always "Bearer"; `expiresIn` is the access token's TTL in seconds.
 */
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUserDto;
}

/** Error response shape. */
export interface AuthErrorResponse {
  code: string;
  message: string;
  retryAfterSeconds?: number;
  lockedUntil?: string;
}

/** Per-auth-context config used by the interceptor. */
export interface AuthInterceptorConfig {
  onSessionLost: () => void;
  onRefreshed: (response: AuthResponse) => void;
}