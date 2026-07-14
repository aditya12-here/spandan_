import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { useAuthStore } from '@/modules/authentication/store';
import { studentAnalyticsService } from './analyticsService';

/**
 * useStudentMetrics — current user's metrics. The studentId is the
 * logged-in user; this hook is role-scoped (only useful for STUDENT).
 */
export function useStudentMetrics(enabled = true) {
  const studentId = useAuthStore((s) => s.user?.userId);
  return useQuery({
    queryKey: studentId
      ? queryKeys.analytics.studentSummary(studentId)
      : ['analytics', 'student', 'disabled'],
    queryFn: ({ signal }) =>
      studentAnalyticsService.metrics(studentId as string, signal),
    enabled: enabled && !!studentId,
    staleTime: 30_000,
  });
}

/**
 * useLeaderboard — class or course leaderboard with cursor pagination.
 */
export function useLeaderboard(params: { courseId?: string; limit?: number } = {}) {
  return useQuery({
    queryKey: queryKeys.analytics.leaderboard(params),
    queryFn: ({ signal }) => studentAnalyticsService.leaderboard(params, signal),
    staleTime: 10_000,
  });
}
