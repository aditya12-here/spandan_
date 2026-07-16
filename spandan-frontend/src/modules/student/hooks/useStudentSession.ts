/**
 * useStudentSession — typed facade for the authenticated student session.
 *
 * Re-exports data points the student module needs without introducing a
 * new store. Every field is derived from existing sources:
 *   - userId, role, fullName, email  → useAuthStore
 *   - currentPath                     → useLocation
 *   - isLiveSessionActive             → pathname match
 *
 * No persistence. No re-renders beyond what the underlying sources cause.
 */

import { useLocation, useParams } from 'react-router-dom';
import { useAuthStore } from '@/core/state/stores/authStore';
import type { SpandanRole } from '@/core/state/stores/authStore';

export interface UseStudentSessionResult {
  userId: string | null;
  role: SpandanRole | null;
  fullName: string | null;
  email: string | null;
  currentPath: string;
  isLiveSessionActive: boolean;
  activeSessionId: string | null;
}

const LIVE_SESSION_PREFIX = '/student/live-session';

/**
 * useStudentSession — the student module's view of "who is here, where are
 * they, what is open". Pages consume this hook instead of each re-deriving
 * fields from `useAuthStore` + `useLocation`.
 */
export function useStudentSession(): UseStudentSessionResult {
  const userId = useAuthStore((s) => s.user?.userId ?? null);
  const role = useAuthStore((s) => s.user?.role ?? null);
  const fullName = useAuthStore((s) => s.user?.fullName ?? null);
  const email = useAuthStore((s) => s.user?.email ?? null);
  const location = useLocation();
  const params = useParams<{ sessionId?: string }>();

  const currentPath = location.pathname;
  const isLiveSessionActive = currentPath.startsWith(LIVE_SESSION_PREFIX);
  const activeSessionId =
    isLiveSessionActive && params.sessionId ? params.sessionId : null;

  return {
    userId,
    role,
    fullName,
    email,
    currentPath,
    isLiveSessionActive,
    activeSessionId,
  };
}
