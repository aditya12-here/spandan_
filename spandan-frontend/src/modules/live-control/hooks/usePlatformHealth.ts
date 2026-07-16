import { useQuery } from '@tanstack/react-query';
import { adminHealthService } from '../api/healthService';

export function usePlatformHealth() {
  return useQuery({
    queryKey: ['live-control', 'health'],
    queryFn: ({ signal }) => adminHealthService.health(signal),
    refetchInterval: 30_000,
    staleTime: 15_000,
  });
}
