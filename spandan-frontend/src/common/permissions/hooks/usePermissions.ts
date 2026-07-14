import { useMemo } from 'react';
import { useAuthStore } from '@/core/state/stores/authStore';
import { ROLE_PERMISSIONS } from '../permissionMap';
import type { Permission } from '../registry';

export function usePermissions(): readonly Permission[] {
  const user = useAuthStore((s) => s.user);
  return useMemo(() => {
    if (!user) return [];
    return ROLE_PERMISSIONS[user.role];
  }, [user]);
}
