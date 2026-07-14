import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import { AUTH_ENDPOINTS } from '../endpoints';
import type {
  AuthResponse,
  AuthUserDto,
  LoginRequest,
  LogoutRequest,
  RefreshTokenRequest,
} from '../types';

/**
 * Auth service — plain functions over the shared `apiClient`.
 *
 * Decision D-6 + D-7. Feature services receive the client via constructor
 * for tests; in production `apiClient` is the only client. Errors
 * normalize to `ApiError` automatically.
 */
export interface AuthService {
  login(body: LoginRequest, signal?: AbortSignal): Promise<AuthResponse>;
  refresh(body: RefreshTokenRequest, signal?: AbortSignal): Promise<AuthResponse>;
  logout(body: LogoutRequest, signal?: AbortSignal): Promise<void>;
  me(signal?: AbortSignal): Promise<AuthUserDto>;
}

export const authService: AuthService = {
  login(body, signal) {
    return apiClient
      .post<AuthResponse>(AUTH_ENDPOINTS.login, body, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  refresh(body, signal) {
    return apiClient
      .post<AuthResponse>(AUTH_ENDPOINTS.refresh, body, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  logout(body, signal) {
    return apiClient
      .post(AUTH_ENDPOINTS.logout, body, { signal })
      .then(() => undefined)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  me(signal) {
    return apiClient
      .get<AuthUserDto>(AUTH_ENDPOINTS.me, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
