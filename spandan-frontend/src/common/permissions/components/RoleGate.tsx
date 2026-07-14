import type { ReactNode } from 'react';
import { useIsRole } from '../hooks/useRole';
import type { SpandanRole } from '../models';

export interface RoleGateProps {
  role: SpandanRole;
  fallback?: ReactNode;
  children: ReactNode;
}

export function RoleGate({ role, fallback, children }: RoleGateProps) {
  const isRole = useIsRole(role);

  if (isRole) return <>{children}</>;

  return <>{fallback ?? null}</>;
}
