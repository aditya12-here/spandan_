import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { notificationsService } from './notificationsService';
import type { ListParams } from '@/core/api/types';

export function useNotifications(params: ListParams = {}, enabled = true) {
  return useQuery({
    queryKey: queryKeys.notifications.list(params),
    queryFn: ({ signal }) => notificationsService.list(params, signal),
    enabled,
    staleTime: 60_000,
  });
}

export function useUnreadCount(enabled = true) {
  return useQuery({
    queryKey: queryKeys.notifications.unreadCount(),
    queryFn: ({ signal }) => notificationsService.unreadCount(signal),
    enabled,
    staleTime: 30_000,
  });
}
