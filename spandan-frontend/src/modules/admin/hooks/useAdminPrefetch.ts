import { useEffect } from 'react';

import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import { queryClient } from '@/core/state/queryClient';
import { queryKeys } from '@/core/api/queryKeys';
import { useAdminSession } from './useAdminSession';

export function useAdminPrefetch(): void {
  const { userId } = useAdminSession();

  useEffect(() => {
    if (!userId) return;

    const from = new Date(Date.now() - 7 * 86400000).toISOString();
    const to = new Date().toISOString();

    void queryClient.prefetchQuery({
      queryKey: [...queryKeys.analytics.all, 'platform', { from, to }],
      queryFn: ({ signal }) =>
        import('../api/analyticsService').then((m) =>
          m.adminAnalyticsService.platformMetrics({ from, to }, signal),
        ),
      staleTime: 60_000,
    });

    void queryClient.prefetchQuery({
      queryKey: queryKeys.review.queue(),
      queryFn: ({ signal }) =>
        apiClient
          .get('/v1/reviews/queue', { signal })
          .then((r) => r.data)
          .catch((err) => Promise.reject(normalizeApiError(err))),
      staleTime: 30_000,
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
      .catch(() => {});
  }, [userId]);
}