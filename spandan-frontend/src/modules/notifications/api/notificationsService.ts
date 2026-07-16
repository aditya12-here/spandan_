import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type { CursorPage, Iso8601Date, ListParams } from '@/core/api/types';

export type NotificationKind = 'info' | 'warning' | 'alert' | 'success';

export interface NotificationDTO {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  link?: string;
  read: boolean;
  createdAt: Iso8601Date;
}

export interface NotificationsService {
  list(
    params: ListParams,
    signal?: AbortSignal,
  ): Promise<CursorPage<NotificationDTO>>;
  unreadCount(signal?: AbortSignal): Promise<{ count: number }>;
  markRead(id: string, signal?: AbortSignal): Promise<NotificationDTO>;
  markAllRead(signal?: AbortSignal): Promise<{ updated: number }>;
  delete(id: string, signal?: AbortSignal): Promise<void>;
}

export const notificationsService: NotificationsService = {
  list(params, signal) {
    return apiClient
      .get<CursorPage<NotificationDTO>>('/v1/notifications', { params, signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  unreadCount(signal) {
    return apiClient
      .get<{ count: number }>('/v1/notifications/unread-count', { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  markRead(id, signal) {
    return apiClient
      .patch<NotificationDTO>(`/v1/notifications/${id}/read`, undefined, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  markAllRead(signal) {
    return apiClient
      .post<{ updated: number }>('/v1/notifications/mark-all-read', undefined, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  delete(id, signal) {
    return apiClient
      .delete(`/v1/notifications/${id}`, { signal })
      .then(() => undefined)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
