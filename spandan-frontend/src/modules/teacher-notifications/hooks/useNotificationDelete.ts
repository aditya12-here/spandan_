import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import { queryKeys } from '@/core/api/queryKeys';

function deleteNotification(id: string, signal?: AbortSignal) {
  return apiClient
    .delete(`/v1/notifications/${id}`, { signal })
    .then(() => undefined)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

export function useNotificationDelete() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteNotification(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: [...queryKeys.notifications.all, 'infinite'] });
      const previousData = qc.getQueryData([...queryKeys.notifications.all, 'infinite']);
      qc.setQueryData(
        [...queryKeys.notifications.all, 'infinite'],
        (old: unknown) => {
          const data = old as { pages: Array<{ items: Array<{ id: string }> }> } | undefined;
          if (!data) return old;
          return {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              items: page.items.filter((item) => item.id !== id),
            })),
          };
        },
      );
      qc.invalidateQueries({ queryKey: queryKeys.notifications.unreadCount() });
      return { previousData };
    },
    onError: (_err, _id, context) => {
      if (context?.previousData) {
        qc.setQueryData([...queryKeys.notifications.all, 'infinite'], context.previousData);
      }
    },
  });
}
