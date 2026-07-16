import { useQuery } from '@tanstack/react-query';
import { adminSessionsService } from '../api/sessionsService';

export function useActiveSessions() {
  return useQuery({
    queryKey: ['live-control', 'sessions', 'active'],
    queryFn: ({ signal }) => adminSessionsService.listActive(signal),
    refetchInterval: 30_000,
    staleTime: 15_000,
  });
}
