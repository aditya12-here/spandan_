export type { SpandanRole, PermissionCheck, NavPermissionItem } from './models';
export type { Permission, PermissionCategory, PermissionRegistryEntry } from './registry';
export { ALL_PERMISSIONS } from './registry';
export { ROLE_PERMISSIONS } from './permissionMap';

export { can } from './utils/can';
export { hasRole, hasAnyRole } from './utils/hasRole';
export { filterByRole, filterByPermission, filterByRoleAndPermission } from './utils/filterByPermission';
export type { FilterableItem } from './utils/filterByPermission';

export { useCan } from './hooks/useCan';
export { useRole, useIsRole } from './hooks/useRole';
export { usePermissions } from './hooks/usePermissions';

export { Can } from './components/Can';
export type { CanProps, CanMode } from './components/Can';
export { RoleGate } from './components/RoleGate';
export type { RoleGateProps } from './components/RoleGate';
export { PermissionGate } from './components/PermissionGate';
export type { PermissionGateProps, GateMode } from './components/PermissionGate';

export { getWorkspaceLanding, isWorkspacePath, getRoleFromPath, WORKSPACE_LANDING } from './navigation/workspaceDetermination';

export { PermissionGuard } from './integration/routeGuard';
export type { PermissionGuardProps } from './integration/routeGuard';
