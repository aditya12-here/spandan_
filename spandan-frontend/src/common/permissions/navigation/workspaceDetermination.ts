import type { SpandanRole } from '../models';

export const WORKSPACE_LANDING: Record<SpandanRole, string> = {
  STUDENT: '/student/home',
  TEACHER: '/teacher/dashboard',
  ADMIN: '/admin/dashboard',
} as const;

export function getWorkspaceLanding(role: SpandanRole | null): string {
  if (!role) return '/login';
  return WORKSPACE_LANDING[role];
}

export function isWorkspacePath(path: string): boolean {
  return path.startsWith('/student') || path.startsWith('/teacher') || path.startsWith('/admin');
}

export function getRoleFromPath(path: string): SpandanRole | null {
  if (path.startsWith('/student')) return 'STUDENT';
  if (path.startsWith('/teacher')) return 'TEACHER';
  if (path.startsWith('/admin')) return 'ADMIN';
  return null;
}
