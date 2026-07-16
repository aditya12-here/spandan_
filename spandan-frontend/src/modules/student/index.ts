/**
 * Public API for the Student Module.
 *
 * Re-exports hooks + workspace composition. Components (the seven
 * feature pages) live in `@/modules/student/pages/*` and are re-exported
 * by the route registry in `@/core/routing/registry/routeRegistry.ts`.
 *
 * The workspace composition (`StudentWorkspaceRoot`) is exported as both
 * `StudentWorkspace` (legacy alias for the registry) and as the named
 * `StudentWorkspaceRoot`.
 */

export { StudentWorkspaceRoot, StudentWorkspaceRoot as default } from './StudentWorkspaceRoot';
export { StudentWorkspaceRoot as StudentWorkspace } from './StudentWorkspaceRoot';

export { StudentWorkspaceErrorFallback } from './StudentWorkspaceErrorFallback';

export { useStudentSession } from './hooks/useStudentSession';
export type { UseStudentSessionResult } from './hooks/useStudentSession';

export { useStudentPrefetch } from './hooks/useStudentPrefetch';
export type { UseStudentPrefetchResult } from './hooks/useStudentPrefetch';

export { useStudentNotificationsBridge } from './hooks/useStudentNotificationsBridge';
