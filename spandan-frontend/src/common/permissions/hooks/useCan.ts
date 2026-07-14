import { useMemo } from 'react';
import { useAuthStore } from '@/core/state/stores/authStore';
import { can } from '../utils/can';
import type { Permission } from '../registry';

export function useCan(permission: Permission): boolean {
  const user = useAuthStore((s) => s.user);
  return useMemo(() => can(user, permission), [user, permission]);
}
