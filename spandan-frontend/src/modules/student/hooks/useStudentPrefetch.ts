/**
 * useStudentPrefetch — fire-and-forget analytics + notifications prefetch.
 *
 * Returns a stable `prefetch()` callback. The workspace calls it once on
 * mount. The callback warms TanStack Query's cache for the student's
 * most-likely next pages so the first navigation after workspace load
 * renders synchronously.
 *
 * No-op when userId is null (unauthenticated). Errors are swallowed —
 * a failed prefetch must never block the workspace shell.
 */

import { useCallback } from 'react';

import { queryClient } from '@/core/state/queryClient';
import { queryKeys } from '@/core/api/queryKeys';
import { studentAnalyticsService } from '../api/analyticsService';
import { useAuthStore } from '@/core/state/stores/authStore';

export interface UseStudentPrefetchResult {
  prefetch: () => void;
}

export function useStudentPrefetch(): UseStudentPrefetchResult {
  const userId = useAuthStore((s) => s.user?.userId ?? null);

  const prefetch = useCallback(() => {
    if (!userId) return;

    // Fire three parallel prefetches. Failures are silently dropped — the
    // page that needs the data will trigger a fresh fetch on demand.
    void queryClient.prefetchQuery({
      queryKey: queryKeys.analytics.studentSummary(userId),
      queryFn: ({ signal }) => studentAnalyticsService.metrics(userId, signal),
      staleTime: 30_000,
    });

    void queryClient.prefetchQuery({
      queryKey: queryKeys.analytics.leaderboard({}),
      queryFn: ({ signal }) => studentAnalyticsService.leaderboard({}, signal),
      staleTime: 10_000,
    });

    void queryClient
      .fetchQuery({
        queryKey: queryKeys.notifications.unreadCount(),
        queryFn: ({ signal }) =>
          import('@/modules/notifications/api/notificationsService').then((m) =>
            m.notificationsService.unreadCount(signal),
          ),
        staleTime: 30_000,
      })
      .catch(() => {
        // Ignore — the badge will lazy-fetch on its own.
      });
  }, [userId]);

  return { prefetch };
}
