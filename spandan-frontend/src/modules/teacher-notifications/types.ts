import type { NotificationDTO } from '@/modules/notifications/api/notificationsService';

export type NotificationCategory =
  | 'live-session'
  | 'student-response'
  | 'resource-update'
  | 'intervention-reminder'
  | 'system';

export type NotificationPriority = 'high' | 'medium' | 'low';

export type SortMode = 'newest' | 'oldest' | 'priority';

export type FilterKind = 'all' | NotificationCategory;

export interface NotificationAction {
  label: string;
  path: string;
}

export interface TeacherNotificationDTO extends NotificationDTO {
  category: NotificationCategory;
  priority: NotificationPriority;
  sourceId?: string;
  sourceType?: string;
  actions?: NotificationAction[];
}
