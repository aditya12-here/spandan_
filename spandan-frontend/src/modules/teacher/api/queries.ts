import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { sessionsService } from './sessionsService';
import type { ListParams } from '@/core/api/types';

export function useSessionsList(params: ListParams = {}) {
  return useQuery({
    queryKey: queryKeys.polling.sessions.list(params),
    queryFn: ({ signal }) => sessionsService.list(params, signal),
    staleTime: 30_000,
  });
}

export function useSessionDetail(id: string | undefined) {
  return useQuery({
    queryKey: id ? queryKeys.polling.sessions.detail(id) : ['sessions', 'detail', 'disabled'],
    queryFn: ({ signal }) => sessionsService.detail(id as string, signal),
    enabled: !!id,
  });
}

export function useCurrentQuestion(sessionId: string | undefined) {
  return useQuery({
    queryKey: sessionId
      ? queryKeys.polling.sessions.currentQuestion(sessionId)
      : ['sessions', 'current', 'disabled'],
    queryFn: ({ signal }) => sessionsService.currentQuestion(sessionId as string, signal),
    enabled: !!sessionId,
    staleTime: 0,
    refetchInterval: 5_000,
  });
}
