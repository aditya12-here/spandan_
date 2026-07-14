import type { SpandanRole } from '../models';

export function hasRole(
  user: { role: SpandanRole } | null | undefined,
  role: SpandanRole,
): boolean {
  if (!user) return false;
  return user.role === role;
}

export function hasAnyRole(
  user: { role: SpandanRole } | null | undefined,
  roles: SpandanRole[],
): boolean {
  if (!user) return false;
  return roles.includes(user.role);
}
