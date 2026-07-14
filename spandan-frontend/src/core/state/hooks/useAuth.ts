/**
 * useAuth — thin ergonomic wrapper around the auth store.
 *
 * Decision D-7. Keeps the call-site readable; if a feature wants the raw
 * `useAuthStore` hook (e.g. for fine-grained selector composition), that's
 * still exported from the same file.
 */

import { useAuthStore } from '../stores/authStore';

export { useAuthStore };

/** Convenience hook: current user or null. */
export function useCurrentUser() {
  return useAuthStore((s) => s.user);
}

/** Convenience hook: current role or null. */
export function useCurrentRole() {
  return useAuthStore((s) => s.user?.role ?? null);
}

/** Convenience hook: am I authenticated? */
export function useIsAuthenticated() {
  return useAuthStore((s) => !!s.user);
}