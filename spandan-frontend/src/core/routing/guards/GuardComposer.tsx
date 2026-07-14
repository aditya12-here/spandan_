import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { AuthGuard } from './AuthGuard';
import { GuestGuard } from './GuestGuard';
import { RoleGuard } from './RoleGuard';
import { SessionGuard } from './SessionGuard';
import { MaintenanceGuard } from './MaintenanceGuard';
import { PermissionGuard } from '@/common/permissions/integration/routeGuard';
import type { RouteGuard } from '../registry/types';

interface GuardComposerProps {
  guards: RouteGuard[] | undefined;
  allow?: import('@/modules/authentication/store').SpandanRole[];
  children: ReactNode;
}

/**
 * GuardComposer — runs an ordered list of guards.
 *
 * Composes AuthGuard / GuestGuard / RoleGuard / etc. Guards are pure
 * redirect-or-render; we compose them by nesting.
 */
export function GuardComposer({ guards, allow, children }: GuardComposerProps) {
  // Always wrap with maintenance so a flip never exposes a route.
  let tree: ReactNode = <MaintenanceGuard>{children}</MaintenanceGuard>;
  for (const guard of guards ?? []) {
    tree = renderGuard(guard, tree, allow);
  }
  return <>{tree}</>;
}

function renderGuard(
  guard: RouteGuard,
  children: ReactNode,
  allow?: import('@/modules/authentication/store').SpandanRole[],
): ReactNode {
  switch (guard.kind) {
    case 'maintenance':
      return <MaintenanceGuard>{children}</MaintenanceGuard>;
    case 'session':
      return <SessionGuard>{children}</SessionGuard>;
    case 'auth':
      return <AuthGuard>{children}</AuthGuard>;
    case 'guest':
      return <GuestGuard>{children}</GuestGuard>;
    case 'role':
      return <RoleGuard allow={allow ?? []}>{children}</RoleGuard>;
    case 'permission':
      return <PermissionGuard permission={guard.permission}>{children}</PermissionGuard>;
    default:
      return children;
  }
}

/**
 * EnsureFocus — restores focus to the main landmark after route change.
 * Mounted at AppRouter level (not in composer).
 */
export function EnsureFocus({ children }: { children: ReactNode }) {
  useEffect(() => {
    const el = document.getElementById('spandan-main-content');
    if (el && el instanceof HTMLElement) {
      el.focus({ preventScroll: true });
    }
  });
  return <>{children}</>;
}