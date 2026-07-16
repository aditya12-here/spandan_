import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useUnreadCount } from '@/modules/notifications/api';

export function NotificationArea() {
  const { data: unreadData } = useUnreadCount();
  const unreadCount = unreadData?.count ?? 0;
  const showBadge = unreadCount > 0;

  return (
    <Link
      to="/student/notifications"
      aria-label={`Notifications${showBadge ? ` (${unreadCount} unread)` : ''}`}
      className="relative h-9 w-9 inline-flex items-center justify-center rounded-md text-text-secondary hover:bg-subtle transition-colors duration-fast"
    >
      <Bell className="h-4 w-4" aria-hidden="true" />
      {showBadge && (
        <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white leading-none">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </Link>
  );
}
