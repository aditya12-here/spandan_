/**
 * Endpoint URL constants — single source of truth for the auth API.
 *
 * Per the auth context.md "API Integration" table, these match the backend
 * `AuthController` mapping (`/api/v1/auth/**`).
 *
 * Anything that needs to talk to the auth service imports from here. Routes are
 * gateway-relative (Vite dev proxy / production gateway both serve under `/api`).
 */

export const AUTH_ENDPOINTS = {
  login: '/api/v1/auth/login',
  logout: '/api/v1/auth/logout',
  refresh: '/api/v1/auth/refresh',
  me: '/api/v1/auth/me',
  // Not used by the frontend in v1:
  // register: '/api/v1/auth/register',
  // validate: '/api/v1/auth/validate',
  // adminUsers: '/api/v1/auth/admin/users',
} as const;

export type AuthEndpoint = (typeof AUTH_ENDPOINTS)[keyof typeof AUTH_ENDPOINTS];