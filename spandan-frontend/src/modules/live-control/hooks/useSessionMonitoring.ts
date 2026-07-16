import { useQuery } from '@tanstack/react-query';
import { adminSessionsService } from '../api/sessionsService';

export function useSessionMonitoring(sessionId: string | null) {
  return useQuery({
    queryKey: ['live-control', 'monitoring', sessionId],
    queryFn: ({ signal }) => adminSessionsService.monitoring(sessionId!, signal),
    enabled: !!sessionId,
    refetchInterval: 15_000,
    staleTime: 10_000,
  });
}
