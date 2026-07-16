import { Trash2 } from 'lucide-react';
import type { TeacherNotificationDTO } from '../types';
import { relativeTime } from '../utils/relativeTime';

const CATEGORY_LABEL: Record<string, string> = {
  'live-session': 'Live Session',
  'student-response': 'Student Response',
  'resource-update': 'Resource Update',
  'intervention-reminder': 'Intervention Reminder',
  system: 'System',
};

const PRIORITY_BADGE: Record<string, string> = {
  high: 'bg-feedback-error-bg text-feedback-error',
  medium: 'bg-feedback-warning-bg text-feedback-warning',
  low: 'bg-feedback-info-bg text-feedback-info',
};

interface NotificationItemProps {
  notification: TeacherNotificationDTO;
  onDelete: (id: string) => void;
  isDeleting?: boolean;
  onClick?: (notification: TeacherNotificationDTO) => void;
}

export function NotificationItem({
  notification,
  onDelete,
  isDeleting,
  onClick,
}: NotificationItemProps) {
  return (
    <button
      className="w-full text-left p-4 border-b border-border-subtle bg-transparent hover:bg-subtle focus-visible:ring-2 focus-visible:ring-border-focus focus-visible:outline-none transition-colors cursor-pointer"
      onClick={() => onClick?.(notification)}
    >
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 rounded-full text-caption font-medium ${PRIORITY_BADGE[notification.priority] ?? 'bg-subtle text-text-secondary'}`}
          >
            {CATEGORY_LABEL[notification.category] ?? notification.category}
          </span>
          {!notification.read && (
            <span className="h-2 w-2 rounded-full bg-brand-primary" aria-label="Unread" />
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-body-xs text-text-tertiary">
            {relativeTime(notification.createdAt)}
          </span>
          <button
            className="inline-flex items-center justify-center p-1 text-text-tertiary hover:text-feedback-error bg-transparent border-none cursor-pointer rounded transition-colors"
            aria-label="Delete"
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              onDelete(notification.id);
            }}
            disabled={isDeleting}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <p className={`text-body-sm m-0 ${notification.read ? 'font-normal' : 'font-semibold'} text-text-primary truncate`}>
        {notification.title}
      </p>
      {notification.body && (
        <p className="text-body-xs text-text-tertiary m-0 mt-1 line-clamp-2">
          {notification.body}
        </p>
      )}
    </button>
  );
}
