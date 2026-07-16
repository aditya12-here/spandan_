import { useState, useCallback, useMemo } from 'react';
import { useSessionsList } from '@/modules/teacher/api/queries';

export function useResourceSession() {
  const { data: sessions, isLoading, error } = useSessionsList({
    filter: { status: 'ended' },
  });

  const [selectedSessionId, setSelectedSessionId] = useState<string | undefined>();

  const sessionList = useMemo(() => sessions?.items ?? [], [sessions]);

  const selectedSession = useMemo(
    () => sessionList.find((s) => s.id === selectedSessionId),
    [sessionList, selectedSessionId],
  );

  const selectSession = useCallback((sessionId: string) => {
    setSelectedSessionId(sessionId);
  }, []);

  return {
    sessions: sessionList,
    selectedSessionId,
    selectedSession,
    selectSession,
    isLoading,
    error,
  };
}
