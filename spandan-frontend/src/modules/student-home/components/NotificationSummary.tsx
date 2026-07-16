import { Link } from 'react-router-dom';
import { useUnreadCount, useNotifications } from '@/modules/notifications/api';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Badge } from '@/core/design-system/components/Badge';
import { Skeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { InlineError } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { InlineEmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { Bell } from 'lucide-react';
import type { NotificationDTO } from '@/modules/notifications/api/notificationsService';
import { relativeTime } from '../utils/relativeTime';

function NotificationItem({ item }: { item: NotificationDTO }) {
  return (
    <div className={`flex items-start gap-3 py-2 ${!item.read ? 'opacity-100' : 'opacity-60'}`}>
      <div className={`mt-0.5 h-2 w-2 rounded-full shrink-0 ${item.read ? 'bg-transparent' : 'bg-brand-primary'}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-body-sm font-medium text-text-primary m-0 truncate">{item.title}</p>
        <p className="text-body-xs text-text-tertiary m-0">{relativeTime(item.createdAt)}</p>
      </div>
    </div>
  );
}

export function NotificationSummary() {
  const { data: unreadData, isLoading: unreadLoading, isError: unreadError, refetch: refetchUnread } = useUnreadCount();
  const { data: listData, isLoading: listLoading, isError: listError, refetch: refetchList } = useNotifications({ limit: 3 }, true);

  const isLoading = unreadLoading || listLoading;
  const isError = unreadError || listError;
  const unreadCount = unreadData?.count ?? 0;
  const items = listData?.items?.slice(0, 3) ?? [];

  if (isError) {
    return (
      <Card>
        <CardBody className="p-4">
          <InlineError message="Notifications unavailable" />
          <button
            onClick={() => { refetchUnread(); refetchList(); }}
            className="text-body-sm text-brand-primary hover:underline mt-2 bg-transparent border-none cursor-pointer p-0"
          >
            Retry
          </button>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Bell size={20} className="text-text-secondary" aria-hidden="true" />
          <div>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>
              {isLoading ? 'Loading...' : `${unreadCount} unread`}
            </CardDescription>
          </div>
        </div>
        {!isLoading && unreadCount > 0 && (
          <Badge variant="brand">{unreadCount}</Badge>
        )}
      </CardHeader>
      <CardBody>
        {isLoading ? (
          <div className="flex flex-col gap-3" aria-busy="true">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3">
                <Skeleton className="h-2 w-2 rounded-full shrink-0" />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-2 w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <InlineEmptyState title="No notifications" description="You are all caught up" />
        ) : (
          <div className="divide-y divide-border-subtle">
            {items.map((item) => (
              <NotificationItem key={item.id} item={item} />
            ))}
          </div>
        )}
        <div className="mt-3 pt-2 border-t border-border-subtle">
          <Link
            to="/student/notifications"
            className="text-body-sm text-brand-primary hover:underline no-underline"
          >
            View all notifications
          </Link>
        </div>
      </CardBody>
    </Card>
  );
}
