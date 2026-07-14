// Notifications API public surface.
export { notificationsService } from './notificationsService';
export type { NotificationDTO, NotificationKind, NotificationsService } from './notificationsService';
export { useNotifications, useUnreadCount } from './queries';
export { useMarkReadMutation, useMarkAllReadMutation } from './mutations';
