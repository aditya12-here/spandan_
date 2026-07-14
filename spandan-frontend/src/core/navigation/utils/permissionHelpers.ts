import { useMemo } from 'react';
import type { SpandanRole } from '@/modules/authentication/store';

export interface PermissibleItem {
  id: string;
  roles?: SpandanRole[];
}

/**
 * usePermissionFilteredNav — filters a list of nav items by role.
 *
 * Items without a `roles` array are visible to everyone.
 * Items with `roles` are visible only if the current role is in the list.
 *
 * Single source of truth for role-gating — used by Sidebar, Command Palette,
 * Quick Actions, and any feature that wants to hide items per role.
 */
export function usePermissionFilteredNav<T extends PermissibleItem>(
  items: T[],
  role: SpandanRole | null,
): T[] {
  return useMemo(() => {
    if (!role) return items;
    return items.filter((item) => {
      if (!item.roles || item.roles.length === 0) return true;
      return item.roles.includes(role);
    });
  }, [items, role]);
}

/**
 * filterByRole — non-hook variant for non-React code (registries, configs).
 */
export function filterByRole<T extends PermissibleItem>(
  items: T[],
  role: SpandanRole | null,
): T[] {
  if (!role) return items;
  return items.filter((item) => {
    if (!item.roles || item.roles.length === 0) return true;
    return item.roles.includes(role);
  });
}

/**
 * isVisibleTo — check a single item against a role.
 */
export function isVisibleTo<T extends PermissibleItem>(
  item: T,
  role: SpandanRole | null,
): boolean {
  if (!role) return true;
  if (!item.roles || item.roles.length === 0) return true;
  return item.roles.includes(role);
}

/**
 * withRoleCheck — wrap a renderer so it only runs when visible to the role.
 */
export function withRoleCheck<T extends PermissibleItem>(
  item: T,
  role: SpandanRole | null,
  render: () => React.ReactNode,
): React.ReactNode {
  return isVisibleTo(item, role) ? render() : null;
}