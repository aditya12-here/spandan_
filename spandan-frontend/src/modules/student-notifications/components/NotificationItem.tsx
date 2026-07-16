import { Info, AlertTriangle, AlertCircle, CheckCircle } from 'lucide-react';
import type { NotificationDTO } from '@/modules/notifications/api';
import { relativeTime } from '../utils/relativeTime';

const KIND_ICON_MAP = {
  info: Info,
  warning: AlertTriangle,
  alert: AlertCircle,
  success: CheckCircle,
} as const;

const KIND_COLOR_MAP = {
  info: 'text-blue-500',
  warning: 'text-amber-500',
  alert: 'text-red-500',
  success: 'text-green-500',
} as const;

interface NotificationItemProps {
  notification: NotificationDTO;
  selected?: boolean;
  expanded?: boolean;
  onSelect: (id: string) => void;
}

export function NotificationItem({ notification, selected, expanded, onSelect }: NotificationItemProps) {
  const Icon = KIND_ICON_MAP[notification.kind];
  const colorClass = KIND_COLOR_MAP[notification.kind];

  return (
    <div
      role="listitem"
      onClick={() => onSelect(notification.id)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(notification.id); } }}
      tabIndex={0}
      aria-label={`${notification.read ? '' : 'Unread '}${notification.kind} notification: ${notification.title}`}
      className={`flex items-start gap-3 p-4 cursor-pointer transition-colors border-b border-gray-100 last:border-b-0 ${
        selected ? 'bg-blue-50' : 'hover:bg-gray-50'
      } ${expanded ? 'bg-gray-50' : ''}`}
    >
      <div className={`mt-0.5 shrink-0 ${colorClass}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          {!notification.read && (
            <span className="h-2 w-2 rounded-full bg-blue-500 shrink-0" aria-label="Unread" />
          )}
          <p className={`text-sm truncate ${notification.read ? 'text-gray-600' : 'text-gray-900 font-medium'}`}>
            {notification.title}
          </p>
        </div>
        <p className="text-xs text-gray-500 mt-0.5 truncate">{notification.body}</p>
      </div>

      <time
        dateTime={notification.createdAt}
        title={new Date(notification.createdAt).toLocaleString()}
        className="text-xs text-gray-400 shrink-0 mt-0.5"
      >
        {relativeTime(notification.createdAt)}
      </time>
    </div>
  );
}
