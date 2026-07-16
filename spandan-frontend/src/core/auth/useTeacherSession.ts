import { useAuthStore } from '@/core/state/stores/authStore';
import { useTeacherSession as useBaseTeacherSession } from '@/modules/teacher/hooks/useTeacherSession';
import type { UseTeacherSessionResult } from '@/modules/teacher/hooks/useTeacherSession';

export interface AugmentedTeacherSession extends UseTeacherSessionResult {
  classroomId: string | undefined;
}

export function useTeacherSession(): AugmentedTeacherSession {
  const base = useBaseTeacherSession();
  const user = useAuthStore((s) => s.user);

  const classroomId = user?.userId ?? undefined;

  return {
    ...base,
    classroomId,
  };
}
