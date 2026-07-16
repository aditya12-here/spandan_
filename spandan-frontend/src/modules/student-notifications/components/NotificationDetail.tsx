import { Info, AlertTriangle, AlertCircle, CheckCircle, ExternalLink } from 'lucide-react';
import type { NotificationDTO } from '@/modules/notifications/api';
import { formatDate } from '../utils/relativeTime';

const KIND_ICON_MAP = {
  info: Info,
  warning: AlertTriangle,
  alert: AlertCircle,
  success: CheckCircle,
} as const;

const KIND_LABEL_MAP = {
  info: 'Info',
  warning: 'Warning',
  alert: 'Alert',
  success: 'Success',
} as const;

const KIND_BADGE_COLOR = {
  info: 'bg-blue-100 text-blue-700',
  warning: 'bg-amber-100 text-amber-700',
  alert: 'bg-red-100 text-red-700',
  success: 'bg-green-100 text-green-700',
} as const;

interface NotificationDetailProps {
  notification: NotificationDTO;
}

export function NotificationDetail({ notification }: NotificationDetailProps) {
  const Icon = KIND_ICON_MAP[notification.kind];

  return (
    <div role="region" aria-labelledby="notification-detail-title" className="p-6">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="h-5 w-5 text-gray-500" aria-hidden="true" />
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${KIND_BADGE_COLOR[notification.kind]}`}
        >
          {KIND_LABEL_MAP[notification.kind]}
        </span>
      </div>

      <h3 id="notification-detail-title" className="text-lg font-semibold text-gray-900 mb-2">
        {notification.title}
      </h3>

      <p className="text-sm text-gray-600 whitespace-pre-wrap mb-4">{notification.body}</p>

      <time dateTime={notification.createdAt} className="text-xs text-gray-400 block mb-4">
        {formatDate(notification.createdAt)}
      </time>

      {notification.link && (
        <a
          href={notification.link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
        >
          View details
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
