import { useInfiniteQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { notificationsService } from '@/modules/notifications/api/notificationsService';

export function useNotificationsInfinite(limit = 20) {
  return useInfiniteQuery({
    queryKey: [...queryKeys.notifications.all, 'infinite', limit] as const,
    queryFn: ({ pageParam, signal }) =>
      notificationsService.list(
        { cursor: pageParam as string | undefined, limit } as never,
        signal,
      ),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.nextCursor : undefined),
  });
}
