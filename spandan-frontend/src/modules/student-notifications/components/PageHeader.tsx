import { useState } from 'react';
import { Bell } from 'lucide-react';
import { useUnreadCount, useMarkAllReadMutation } from '@/modules/notifications/api';

export function PageHeader() {
  const [showConfirm, setShowConfirm] = useState(false);
  const { data: unreadData } = useUnreadCount();
  const markAllRead = useMarkAllReadMutation();
  const unreadCount = unreadData?.count ?? 0;

  const handleMarkAllRead = () => {
    if (showConfirm) {
      markAllRead.mutate(undefined, {
        onSettled: () => setShowConfirm(false),
      });
    } else {
      setShowConfirm(true);
    }
  };

  return (
    <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200">
      <div className="flex items-center gap-2">
        <Bell className="h-5 w-5 text-gray-500" aria-hidden="true" />
        <h1 className="text-lg font-semibold text-gray-900">Notifications</h1>
        {unreadCount > 0 && (
          <span className="inline-flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-primary text-xs font-medium text-white">
            {unreadCount}
          </span>
        )}
      </div>

      {unreadCount > 0 && (
        <div className="relative">
          <button
            onClick={handleMarkAllRead}
            disabled={markAllRead.isPending}
            aria-label="Mark all notifications as read"
            className="text-sm font-medium text-primary hover:text-primary-dark transition-colors disabled:opacity-50"
          >
            {showConfirm ? 'Confirm mark all read?' : 'Mark all read'}
          </button>

          {showConfirm && (
            <div className="absolute right-0 top-8 z-10">
              <button
                onClick={() => setShowConfirm(false)}
                className="ml-2 text-xs text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
