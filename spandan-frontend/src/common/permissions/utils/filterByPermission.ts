import type { SpandanRole } from '../models';
import { hasAnyRole } from './hasRole';
import { can } from './can';
import type { Permission } from '../registry';

export interface FilterableItem {
  roles?: SpandanRole[];
  permissions?: Permission[];
}

export function filterByRole<T extends FilterableItem>(
  items: T[],
  user: { role: SpandanRole } | null,
): T[] {
  if (!user) return items.filter((item) => !item.roles || item.roles.length === 0);
  return items.filter((item) => {
    if (!item.roles || item.roles.length === 0) return true;
    return hasAnyRole(user, item.roles);
  });
}

export function filterByPermission<T extends FilterableItem>(
  items: T[],
  user: { role: SpandanRole } | null,
): T[] {
  if (!user) return items.filter((item) => !item.permissions || item.permissions.length === 0);
  return items.filter((item) => {
    if (!item.permissions || item.permissions.length === 0) return true;
    return item.permissions.some((permission) => can(user, permission));
  });
}

export function filterByRoleAndPermission<T extends FilterableItem>(
  items: T[],
  user: { role: SpandanRole } | null,
): T[] {
  return filterByPermission(filterByRole(items, user), user);
}
