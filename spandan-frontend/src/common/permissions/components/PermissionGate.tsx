import type { ReactNode } from 'react';
import { useCan } from '../hooks/useCan';
import type { Permission } from '../registry';

export type GateMode = 'all' | 'any';

export interface PermissionGateProps {
  permissions: Permission[];
  mode?: GateMode;
  fallback?: ReactNode;
  children: ReactNode;
}

export function PermissionGate({ permissions, mode = 'all', fallback, children }: PermissionGateProps) {
  const results = permissions.map((p) => useCan(p));
  const allowed = mode === 'all' ? results.every(Boolean) : results.some(Boolean);

  if (allowed) return <>{children}</>;

  return <>{fallback ?? null}</>;
}
