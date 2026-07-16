import { useLocation, useParams } from 'react-router-dom';
import { useAuthStore } from '@/core/state/stores/authStore';
import type { SpandanRole } from '@/core/state/stores/authStore';

export interface UseTeacherSessionResult {
  userId: string | null;
  role: SpandanRole | null;
  fullName: string | null;
  email: string | null;
  currentPath: string;
  isLiveSessionActive: boolean;
  activeSessionId: string | null;
}

const LIVE_MONITORING_PREFIX = '/teacher/live-monitoring';

export function useTeacherSession(): UseTeacherSessionResult {
  const userId = useAuthStore((s) => s.user?.userId ?? null);
  const role = useAuthStore((s) => s.user?.role ?? null);
  const fullName = useAuthStore((s) => s.user?.fullName ?? null);
  const email = useAuthStore((s) => s.user?.email ?? null);
  const location = useLocation();
  const params = useParams<{ sessionId?: string }>();

  const currentPath = location.pathname;
  const isLiveSessionActive = currentPath.startsWith(LIVE_MONITORING_PREFIX);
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
