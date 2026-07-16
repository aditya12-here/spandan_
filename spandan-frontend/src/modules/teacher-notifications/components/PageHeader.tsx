import { useUnreadCount } from '@/modules/notifications/api/queries';

export function PageHeader() {
  const { data: unreadData } = useUnreadCount();
  const unreadCount = unreadData?.count ?? 0;

  return (
    <div className="flex items-center gap-3 mb-4">
      <h1 className="text-h2 font-semibold text-text-primary m-0">Notifications</h1>
      {unreadCount > 0 && (
        <span className="text-body-sm text-brand-primary font-semibold">
          {unreadCount} unread
        </span>
      )}
    </div>
  );
}
