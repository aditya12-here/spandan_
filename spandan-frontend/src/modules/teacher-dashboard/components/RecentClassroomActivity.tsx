import { Link } from 'react-router-dom';
import { useNotifications } from '@/modules/notifications/api';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Skeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { InlineError } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { Inbox, Info, AlertTriangle, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { NotificationDTO, NotificationKind } from '@/modules/notifications/api/notificationsService';
import { relativeTime } from '../utils/relativeTime';

const kindIcon: Record<NotificationKind, typeof Info> = {
  info: Info,
  warning: AlertTriangle,
  alert: AlertCircle,
  success: CheckCircle2,
};

const kindColor: Record<NotificationKind, string> = {
  info: 'text-brand-primary',
  warning: 'text-feedback-warning',
  alert: 'text-feedback-error',
  success: 'text-feedback-success',
};

function ActivityItem({ item }: { item: NotificationDTO }) {
  const Icon = kindIcon[item.kind] ?? Info;
  return (
    <div className="flex items-start gap-3 py-3">
      <div className="flex flex-col items-center">
        <Icon size={16} className={`${kindColor[item.kind]} shrink-0 mt-0.5`} aria-hidden="true" />
        <div className="w-px flex-1 bg-border-subtle mt-2" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1 pb-3">
        <p className="text-body-sm font-medium text-text-primary m-0">{item.title}</p>
        {item.body && (
          <p className="text-body-xs text-text-tertiary m-0 mt-0.5 line-clamp-2">{item.body}</p>
        )}
        <p className="text-body-xs text-text-tertiary m-0 mt-1">{relativeTime(item.createdAt)}</p>
      </div>
    </div>
  );
}

export function RecentClassroomActivity() {
  const { data, isLoading, isError, error, refetch } = useNotifications({}, true);

  if (isLoading) {
    return (
      <Card aria-busy="true">
        <CardHeader>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-3 w-48 mt-1" />
        </CardHeader>
        <CardBody>
          <div className="flex flex-col gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3">
                <Skeleton className="h-4 w-4 rounded-full shrink-0" />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-2 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardBody className="p-4">
          <InlineError message={error instanceof Error ? error.message : 'Activity unavailable'} />
          <button
            onClick={() => { refetch(); }}
            className="text-body-sm text-brand-primary hover:underline mt-2 bg-transparent border-none cursor-pointer p-0"
          >
            Retry
          </button>
        </CardBody>
      </Card>
    );
  }

  const items = data?.items ?? [];
  const hasMore = data?.hasMore ?? false;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Recent Classroom Activity</CardTitle>
          <CardDescription>Your latest notifications and updates</CardDescription>
        </div>
      </CardHeader>
      <CardBody>
        {items.length === 0 ? (
          <EmptyState
            title="No recent activity"
            description="Classroom activity will appear here"
            icon={<Inbox size={32} className="text-text-tertiary" />}
            fillHeight={false}
          />
        ) : (
          <>
            <div className="divide-y divide-border-subtle">
              {items.map((item) => (
                <ActivityItem key={item.id} item={item} />
              ))}
            </div>
            <div className="mt-3 pt-2 border-t border-border-subtle">
              <Link
                to="/teacher/notifications"
                className="text-body-sm text-brand-primary hover:underline no-underline"
              >
                {hasMore ? 'View all activity' : 'View notifications'}
              </Link>
            </div>
          </>
        )}
      </CardBody>
    </Card>
  );
}
