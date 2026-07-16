import { useParams } from 'react-router-dom';
import { useTeacherSession } from '@/modules/teacher/hooks/useTeacherSession';
import { useLiveSessionState } from '../api/queries';

export function useLiveMonitoring() {
  const { sessionId: routeSessionId } = useParams<{ sessionId?: string }>();
  const teacherSession = useTeacherSession();

  const sessionId = routeSessionId ?? teacherSession.activeSessionId;
  const sessionQuery = useLiveSessionState(sessionId ?? undefined);

  return {
    sessionId: sessionId ?? null,
    session: sessionQuery.data ?? null,
    isLoading: sessionQuery.isLoading,
    isError: sessionQuery.isError,
    error: sessionQuery.error,
  };
}
