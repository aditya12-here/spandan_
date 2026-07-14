import type { SpandanRole } from '@/modules/authentication/store';
import type { QuickAction } from './QuickActionButton';

/**
 * QUICK_ACTIONS_REGISTRY — central registry of quick actions.
 *
 * Per-context functions look up which actions apply to a screen.
 * Each action declares its own `roles` filter so the permission layer
 * can hide items per role.
 */

const ACTIONS_REGISTRY: Record<string, QuickAction[]> = {
  dashboard: [
    { id: 'start-session', label: 'Start session', roles: ['TEACHER'] },
    { id: 'review-queue', label: 'Review queue', roles: ['ADMIN'] },
    { id: 'join-session', label: 'Join session', roles: ['STUDENT'] },
  ],
  session: [
    { id: 'end-session', label: 'End session', roles: ['TEACHER'] },
    { id: 'launch-quiz', label: 'Launch quiz', roles: ['TEACHER', 'ADMIN'] },
    { id: 'leave-session', label: 'Leave session', roles: ['STUDENT'] },
  ],
  review: [
    { id: 'approve', label: 'Approve', roles: ['ADMIN'] },
    { id: 'reject', label: 'Reject', roles: ['ADMIN'] },
    { id: 'edit', label: 'Edit', roles: ['ADMIN'] },
  ],
};

export const QUICK_ACTIONS_REGISTRY: QuickAction[] = Object.values(
  ACTIONS_REGISTRY,
).flat();

export function actionsForContext(
  context: string,
  _role: SpandanRole | null,
): QuickAction[] {
  return ACTIONS_REGISTRY[context] ?? [];
}