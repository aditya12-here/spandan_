import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { sessionsService } from './sessionsService';

export function useStartSessionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => sessionsService.start(id),
    onSuccess: (data) => {
      qc.setQueryData(queryKeys.polling.sessions.detail(data.id), data);
      qc.invalidateQueries({ queryKey: ['sessions', 'list'] });
    },
  });
}

export function useEndSessionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => sessionsService.end(id),
    onSuccess: (data) => {
      qc.setQueryData(queryKeys.polling.sessions.detail(data.id), data);
      qc.invalidateQueries({ queryKey: ['sessions', 'list'] });
    },
  });
}

export function useCreateSessionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Parameters<typeof sessionsService.create>[0]) =>
      sessionsService.create(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sessions', 'list'] });
    },
  });
}
