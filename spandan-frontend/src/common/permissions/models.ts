import type { Permission } from './registry';

export type SpandanRole = 'STUDENT' | 'TEACHER' | 'ADMIN';

export interface PermissionCheck {
  user: { role: SpandanRole } | null;
  permission: Permission;
}

export interface NavPermissionItem {
  id: string;
  label: string;
  roles?: SpandanRole[];
  permissions?: Permission[];
  children?: NavPermissionItem[];
}
