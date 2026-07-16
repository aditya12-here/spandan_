import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { notificationsService } from './notificationsService';
import type { NotificationDTO } from './notificationsService';

function updateItems(
  old: unknown,
  predicate: (n: NotificationDTO) => NotificationDTO,
): unknown {
  const list = old as { items?: NotificationDTO[] } | undefined;
  if (!list || !Array.isArray(list.items)) return old;
  return { ...list, items: list.items.map(predicate) };
}

export function useMarkReadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsService.markRead(id),
    onSuccess: (data) => {
      qc.setQueryData(
        queryKeys.notifications.list({}),
        (old) => updateItems(old, (n) => (n.id === data.id ? { ...n, read: true } : n)),
      );
      qc.invalidateQueries({ queryKey: queryKeys.notifications.unreadCount() });
    },
  });
}

export function useDeleteNotificationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsService.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}

export function useMarkAllReadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => notificationsService.markAllRead(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}