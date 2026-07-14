import type { SpandanRole } from '../models';
import type { Permission } from '../registry';
import { ROLE_PERMISSIONS } from '../permissionMap';

export function can(
  user: { role: SpandanRole } | null | undefined,
  permission: Permission,
): boolean {
  if (!user) return false;
  const permissions = ROLE_PERMISSIONS[user.role];
  return permissions.includes(permission);
}
