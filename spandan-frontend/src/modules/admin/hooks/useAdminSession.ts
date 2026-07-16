import { useAuthStore } from '@/modules/authentication/store';
import { useLocation } from 'react-router-dom';
import type { SpandanRole } from '@/core/state/stores/authStore';

export interface AdminSession {
  userId: string | null;
  role: SpandanRole | null;
  fullName: string | null;
  email: string | null;
  currentPath: string;
  isLiveControlActive: boolean;
}

export function useAdminSession(): AdminSession {
  const { user } = useAuthStore();
  const location = useLocation();

  const userId = user?.userId ?? null;
  const role = user?.role ?? null;
  const fullName = user?.fullName ?? user?.email ?? 'Admin';
  const email = user?.email ?? null;
  const currentPath = location.pathname;
  const isLiveControlActive = currentPath.startsWith('/admin/live-control');

  return {
    userId,
    role,
    fullName,
    email,
    currentPath,
    isLiveControlActive,
  };
}