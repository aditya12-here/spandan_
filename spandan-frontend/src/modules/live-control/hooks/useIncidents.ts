import { useQuery } from '@tanstack/react-query';
import { adminIncidentsService } from '../api/incidentsService';

export function useIncidents() {
  return useQuery({
    queryKey: ['live-control', 'incidents'],
    queryFn: ({ signal }) => adminIncidentsService.list(signal),
    refetchInterval: 30_000,
    staleTime: 15_000,
  });
}
