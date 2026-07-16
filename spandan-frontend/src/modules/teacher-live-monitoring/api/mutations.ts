import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { liveMonitoringService } from './liveMonitoringService';

export function useShowQuestionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ sessionId, questionId }: { sessionId: string; questionId: string }) =>
      liveMonitoringService.showQuestion(sessionId, questionId),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: queryKeys.liveMonitoring.session(variables.sessionId) });
    },
  });
}

export function useCloseQuestionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ sessionId, questionId }: { sessionId: string; questionId: string }) =>
      liveMonitoringService.closeQuestion(sessionId, questionId),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: queryKeys.liveMonitoring.session(variables.sessionId) });
    },
  });
}

export function useAdvanceQuestionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) =>
      liveMonitoringService.advanceQuestion(sessionId),
    onSuccess: (_data, sessionId) => {
      qc.invalidateQueries({ queryKey: queryKeys.liveMonitoring.session(sessionId) });
    },
  });
}
