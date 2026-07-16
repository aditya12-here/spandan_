// Public API for the Routing System (core/routing).

// Registry
export { routeRegistry } from './registry/routeRegistry';
export type {
  RouteNode,
  RouteMeta,
  RouteGuard,
  RouteLoader,
  RouteMatch,
  WorkspaceKey,
  RedirectTarget,
  RouteSlot,
} from './registry/types';
export {
  getRouteByPath,
  listRoutesForWorkspace,
  matchRoute,
} from './registry/helpers';
export { routeRegistry as default } from './registry/routeRegistry';

// Guards
export { AuthGuard } from './guards/AuthGuard';
export { GuestGuard } from './guards/GuestGuard';
export { RoleGuard } from './guards/RoleGuard';
export { SessionGuard } from './guards/SessionGuard';
export { MaintenanceGuard } from './guards/MaintenanceGuard';
export { GuardComposer, EnsureFocus } from './guards/GuardComposer';

// Workspaces
export { StudentWorkspace } from './workspaces/StudentWorkspace';
// TeacherWorkspace is module-owned — see @/modules/teacher/workspace
export { AdminWorkspace } from './workspaces/AdminWorkspace';
export { SharedWorkspace } from './workspaces/SharedWorkspace';
export { WorkspaceLoader } from './workspaces/WorkspaceLoader';

// Transitions
export { RouteTransition } from './transitions/RouteTransition';

// Errors
export { NotFound } from './error/NotFound';
export { Unauthorized } from './error/Unauthorized';
export { ServerError } from './error/ServerError';
export { NetworkError } from './error/NetworkError';
export { SessionExpired } from './error/SessionExpired';
export { Maintenance } from './error/Maintenance';

// Utilities
export {
  safeRedirectPath,
  withFromParam,
} from './utils/redirectSafety';
export {
  parseSearchParams,
  buildSearchString,
  parsers,
} from './utils/searchParams';
export { useTypedParams } from './utils/useTypedParams';
export { useDocumentRoute } from './utils/useDocumentRoute';
export { useFocusRoute } from './utils/useFocusRoute';
export { useScrollRestoration } from './utils/useScrollRestoration';

// useRequireAuth is exported via re-export from core/layout (back-compat)
// Router entry
export { useRequireAuth } from '@/core/layout/utils/useRequireAuth';
export { AppRouter } from './AppRouter';