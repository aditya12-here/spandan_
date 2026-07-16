import { Bell } from 'lucide-react';

export function NotificationEmpty() {
  return (
    <div role="status" className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <Bell className="h-12 w-12 text-gray-300 mb-4" aria-hidden="true" />
      <h3 className="text-lg font-medium text-gray-900 mb-1">No notifications yet</h3>
      <p className="text-sm text-gray-500 max-w-sm">
        When you receive notifications, they will appear here.
      </p>
    </div>
  );
}
