import { useMemo, useState } from 'react';
import { useMediaQuery } from '@/core/hooks/responsive/useMediaQuery';
import { useMarkReadMutation } from '@/modules/notifications/api';
import { NotificationFilter, type FilterKind } from './NotificationFilter';
import { NotificationItem } from './NotificationItem';
import { NotificationDetail } from './NotificationDetail';
import { NotificationSkeleton } from './NotificationSkeleton';
import { NotificationEmpty } from './NotificationEmpty';
import type { UseInfiniteQueryResult, InfiniteData } from '@tanstack/react-query';
import type { CursorPage } from '@/core/api/types';
import type { NotificationDTO } from '@/modules/notifications/api';

type NotificationsQuery = UseInfiniteQueryResult<InfiniteData<CursorPage<NotificationDTO>>>;

interface NotificationListProps {
  query: NotificationsQuery;
}

export function NotificationList({ query }: NotificationListProps) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [filterKind, setFilterKind] = useState<FilterKind>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const markRead = useMarkReadMutation();

  const allNotifications = useMemo(
    () => query.data?.pages.flatMap((p) => p.items) ?? [],
    [query.data],
  );

  const filtered = useMemo(
    () =>
      filterKind === 'all'
        ? allNotifications
        : allNotifications.filter((n) => n.kind === filterKind),
    [allNotifications, filterKind],
  );

  const selected = useMemo(
    () => filtered.find((n) => n.id === selectedId) ?? null,
    [filtered, selectedId],
  );

  const handleSelect = (id: string) => {
    if (isDesktop) {
      setSelectedId(id);
      setExpandedId(null);
    } else {
      setExpandedId((prev) => (prev === id ? null : id));
      setSelectedId(null);
    }
    if (!id) return;
    const notif = allNotifications.find((n) => n.id === id);
    if (notif && !notif.read) {
      markRead.mutate(id);
    }
  };

  if (query.isLoading) {
    return <NotificationSkeleton count={6} />;
  }

  if (query.isError) {
    return (
      <div role="alert" className="p-4">
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          <p className="font-medium mb-1">Failed to load notifications</p>
          <p className="mb-2">{(query.error as Error)?.message ?? 'An error occurred'}</p>
          <button
            onClick={() => query.refetch()}
            className="text-sm font-medium text-red-700 underline hover:no-underline"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!query.isLoading && filtered.length === 0) {
    return (
      <>
        <NotificationFilter active={filterKind} onChange={setFilterKind} />
        <NotificationEmpty />
      </>
    );
  }

  return (
    <div className={`flex ${isDesktop ? 'gap-0' : 'flex-col'}`}>
      <div className={isDesktop ? 'w-[480px] shrink-0 border-r border-gray-200' : 'w-full'}>
        <NotificationFilter active={filterKind} onChange={setFilterKind} />
        <div role="list" className="divide-y divide-gray-100">
          {filtered.map((n) => (
            <NotificationItem
              key={n.id}
              notification={n}
              selected={isDesktop ? selectedId === n.id : false}
              expanded={!isDesktop ? expandedId === n.id : false}
              onSelect={handleSelect}
            />
          ))}
        </div>

        {query.hasNextPage && (
          <div className="p-4 text-center">
            <button
              onClick={() => query.fetchNextPage()}
              disabled={query.isFetchingNextPage}
              className="px-4 py-2 text-sm font-medium text-primary hover:bg-blue-50 rounded-md transition-colors disabled:opacity-50"
            >
              {query.isFetchingNextPage ? 'Loading...' : 'Load more'}
            </button>
          </div>
        )}
      </div>

      {isDesktop && selected && (
        <div className="flex-1 min-w-0">
          <NotificationDetail notification={selected} />
        </div>
      )}
    </div>
  );
}
