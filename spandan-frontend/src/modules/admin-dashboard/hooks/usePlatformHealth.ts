import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { adminHealthService } from '../api/healthService';

export function usePlatformHealth() {
  return useQuery({
    queryKey: queryKeys.admin.health(),
    queryFn: ({ signal }) => adminHealthService.health(signal),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}
