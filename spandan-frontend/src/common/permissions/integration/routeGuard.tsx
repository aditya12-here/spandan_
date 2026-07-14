import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/core/state/stores/authStore';
import { can } from '../utils/can';
import type { Permission } from '../registry';

export interface PermissionGuardProps {
  permission: Permission;
  children: ReactNode;
}

export function PermissionGuard({ permission, children }: PermissionGuardProps) {
  const user = useAuthStore((s) => s.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!can(user, permission)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}
