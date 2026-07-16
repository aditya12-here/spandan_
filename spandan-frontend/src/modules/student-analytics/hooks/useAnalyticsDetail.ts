import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/core/state/stores/authStore';
import { queryKeys } from '@/core/state/queryKeys';
import { analyticsDetailService } from '../api/analyticsService';
import type { StudentAnalyticsDetailDTO } from '../types';

export function useAnalyticsDetail() {
  const studentId = useAuthStore((s) => s.user?.userId);

  return useQuery<StudentAnalyticsDetailDTO>({
    queryKey: [...queryKeys.analytics.studentSummary(studentId ?? '_'), 'detail'],
    queryFn: ({ signal }) => analyticsDetailService.detail(studentId!, signal),
    enabled: !!studentId,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}
