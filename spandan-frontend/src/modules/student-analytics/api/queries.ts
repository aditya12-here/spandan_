import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/core/state/stores/authStore';
import { queryKeys } from '@/core/state/queryKeys';
import { analyticsDetailService } from './analyticsService';

export function useAnalyticsDetail() {
  const studentId = useAuthStore((s) => s.user?.userId);

  return useQuery({
    queryKey: [...queryKeys.analytics.studentSummary(studentId ?? '_'), 'detail'],
    queryFn: ({ signal }) => analyticsDetailService.detail(studentId!, signal),
    enabled: !!studentId,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}

export function useAnalyticsTrends(period: string) {
  const studentId = useAuthStore((s) => s.user?.userId);

  return useQuery({
    queryKey: ['analytics', 'student', studentId, 'trends', period],
    queryFn: ({ signal }) => analyticsDetailService.trends(studentId!, period, signal),
    enabled: !!studentId,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
}
