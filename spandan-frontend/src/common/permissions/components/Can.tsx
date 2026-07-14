import type { ReactNode } from 'react';
import { useCan } from '../hooks/useCan';
import type { Permission } from '../registry';

export type CanMode = 'hide' | 'disable' | 'readonly';

export interface CanProps {
  permission: Permission;
  mode?: CanMode;
  fallback?: ReactNode;
  children: ReactNode;
}

export function Can({ permission, mode = 'hide', fallback, children }: CanProps) {
  const allowed = useCan(permission);

  if (allowed) return <>{children}</>;

  if (mode === 'disable') {
    return (
      <span aria-disabled="true" tabIndex={-1} className="pointer-events-none opacity-50" role="button">
        {children}
      </span>
    );
  }

  if (mode === 'readonly') {
    return <span aria-readonly="true">{children}</span>;
  }

  return <>{fallback ?? null}</>;
}
