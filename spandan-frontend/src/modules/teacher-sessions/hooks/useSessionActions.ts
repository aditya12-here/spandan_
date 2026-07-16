import { useCallback } from 'react';
import { useStartSessionMutation, useEndSessionMutation } from '@/modules/teacher/api';

export function useSessionActions() {
  const startMutation = useStartSessionMutation();
  const endMutation = useEndSessionMutation();

  const startSession = useCallback(async (id: string) => {
    await startMutation.mutateAsync(id);
  }, [startMutation]);

  const endSession = useCallback(async (id: string) => {
    await endMutation.mutateAsync(id);
  }, [endMutation]);

  return {
    startSession,
    endSession,
    isStarting: startMutation.isPending,
    isEnding: endMutation.isPending,
    startError: startMutation.error,
    endError: endMutation.error,
  };
}
