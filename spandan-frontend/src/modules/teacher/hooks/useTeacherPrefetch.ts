import { useCallback } from 'react';

import { queryClient } from '@/core/state/queryClient';
import { queryKeys } from '@/core/api/queryKeys';
import { useAuthStore } from '@/core/state/stores/authStore';
import { sessionsService } from '../api/sessionsService';

export interface UseTeacherPrefetchResult {
  prefetch: () => void;
}

export function useTeacherPrefetch(): UseTeacherPrefetchResult {
  const userId = useAuthStore((s) => s.user?.userId ?? null);

  const prefetch = useCallback(() => {
    if (!userId) return;

    void queryClient.prefetchQuery({
      queryKey: queryKeys.polling.sessions.list({}),
      queryFn: ({ signal }) => sessionsService.list({}, signal),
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

  return { prefetch };
}
