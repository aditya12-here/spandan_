import type { SpandanRole } from '@/modules/authentication/store';

export interface WorkspaceMeta {
  /** Short label used in the header. */
  title: string;
  /** Single-sentence description. */
  description: string;
}

/**
 * Per-role workspace metadata.
 *
 * Used by `WorkspaceLayout`, `WorkspaceTitle` (header), and route
 * titles. Single source of truth for "what is this workspace called".
 */
export const WORKSPACE_META: Record<SpandanRole, WorkspaceMeta> = {
  STUDENT: {
    title: 'Student',
    description: 'Your learning, live sessions, and progress.',
  },
  TEACHER: {
    title: 'Teacher',
    description: 'Run live sessions, monitor engagement, recommend interventions.',
  },
  ADMIN: {
    title: 'Admin',
    description: 'Author questions, review AI output, publish quizzes.',
  },
};

/**
 * useWorkspaceMeta hook variant.
 */
export function workspaceMetaFor(role: SpandanRole): WorkspaceMeta {
  return WORKSPACE_META[role];
}