import { ArrowLeft, ExternalLink, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { TeacherNotificationDTO } from '../types';
import { formatDate } from '../utils/relativeTime';
import { resolveNotificationPath } from '../utils/deepLink';
import { useMarkReadMutation } from '@/modules/notifications/api/mutations';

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

interface NotificationDetailProps {
  notification: TeacherNotificationDTO;
  onBack: () => void;
  onDelete: (id: string) => void;
  isDeleting?: boolean;
}

export function NotificationDetail({
  notification,
  onBack,
  onDelete,
  isDeleting,
}: NotificationDetailProps) {
  const navigate = useNavigate();
  const { mutate: markRead } = useMarkReadMutation();
  const path = resolveNotificationPath(notification);

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <button
          className="inline-flex items-center gap-1.5 text-body-sm text-text-secondary hover:text-text-primary bg-transparent border-none cursor-pointer px-2 py-1 rounded-md transition-colors"
          onClick={onBack}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back
        </button>
        <button
          className="inline-flex items-center gap-1.5 text-body-sm text-feedback-error hover:opacity-80 bg-transparent border-none cursor-pointer px-2 py-1 rounded-md transition-colors"
          onClick={() => onDelete(notification.id)}
          disabled={isDeleting}
        >
          <Trash2 size={14} aria-hidden="true" />
          Delete
        </button>
      </div>

      <div className="flex items-center gap-2">
        <span
          className={`px-2 py-0.5 rounded-full text-caption font-medium ${PRIORITY_BADGE[notification.priority] ?? 'bg-subtle text-text-secondary'}`}
        >
          {CATEGORY_LABEL[notification.category] ?? notification.category}
        </span>
      </div>

      <h2 className="text-h3 font-semibold text-text-primary m-0">{notification.title}</h2>

      {notification.body && <p className="text-body text-text-secondary m-0">{notification.body}</p>}

      <p className="text-body-xs text-text-tertiary m-0">
        {formatDate(notification.createdAt)}
      </p>

      {notification.actions && notification.actions.length > 0 && (
        <>
          <hr className="border-border-subtle m-0" />
          <div className="flex flex-wrap gap-2">
            {notification.actions.map((action, i) => (
              <button
                key={i}
                className="inline-flex items-center gap-1.5 text-body-sm px-3 py-1.5 border border-border-default rounded-md text-text-primary hover:bg-subtle bg-transparent cursor-pointer transition-colors"
                onClick={() => {
                  if (!notification.read) markRead(notification.id);
                  navigate(action.path);
                }}
              >
                {action.label}
                <ExternalLink size={14} aria-hidden="true" />
              </button>
            ))}
          </div>
        </>
      )}

      {path && (
        <>
          <hr className="border-border-subtle m-0" />
          <button
            className="inline-flex items-center gap-1.5 text-body-sm px-4 py-2 rounded-md bg-brand-primary text-text-inverse hover:opacity-90 border-none cursor-pointer transition-opacity w-fit"
            onClick={() => {
              if (!notification.read) markRead(notification.id);
              navigate(path);
            }}
          >
            Go to source
            <ExternalLink size={14} aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
