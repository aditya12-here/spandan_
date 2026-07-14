export type NotificationType =
  | 'assignment'
  | 'quiz'
  | 'feedback'
  | 'announcement'
  | 'reminder'
  | 'achievement'
  | 'system'
  | 'message';

export interface BaseNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

export interface InAppNotification extends BaseNotification {
  actionUrl?: string;
  imageUrl?: string;
  dismissable: boolean;
  expiresAt?: string;
}

export interface PushNotification extends BaseNotification {
  priority: 'high' | 'normal' | 'low';
  sound?: string;
  badge?: number;
  category?: string;
}
