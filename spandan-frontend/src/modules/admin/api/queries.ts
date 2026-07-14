import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { adminAnalyticsService } from './analyticsService';
import type { Iso8601Date } from '@/core/api/types';

export function usePlatformMetrics(params: { from: Iso8601Date; to: Iso8601Date }) {
  return useQuery({
    queryKey: [...queryKeys.analytics.all, 'platform', params] as const,
    queryFn: ({ signal }) => adminAnalyticsService.platformMetrics(params, signal),
    staleTime: 60_000,
  });
}
