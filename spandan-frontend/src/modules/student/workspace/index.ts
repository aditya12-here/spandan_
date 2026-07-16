/**
 * Public re-export of the student workspace composition.
 *
 * The route registry lazy-loads `StudentWorkspace` from
 * `@/modules/student/workspace`. That symbol is now provided by
 * `StudentWorkspaceRoot` (the module-owned composition that adds the
 * notifications bridge, prefetch, and workspace-scoped error fallback).
 *
 * Existing imports continue to work — the workspace re-export is
 * preserved as a name.
 */

export { StudentWorkspaceRoot as StudentWorkspace } from '@/modules/student/StudentWorkspaceRoot';
import { StudentWorkspaceRoot } from '@/modules/student/StudentWorkspaceRoot';
export default StudentWorkspaceRoot;
