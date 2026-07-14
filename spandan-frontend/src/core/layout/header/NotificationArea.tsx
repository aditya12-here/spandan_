import { Bell } from 'lucide-react';

/**
 * NotificationArea — header bell with unread count.
 *
 * Visual placeholder. Live notification list is wired in the Notification
 * feature module; this component is the header affordance.
 */
export function NotificationArea() {
  return (
    <button
      type="button"
      aria-label="Notifications"
      className="relative h-9 w-9 inline-flex items-center justify-center rounded-md text-text-secondary hover:bg-subtle transition-colors duration-fast"
    >
      <Bell className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}