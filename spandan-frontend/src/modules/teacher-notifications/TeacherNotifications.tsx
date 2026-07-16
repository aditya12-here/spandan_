import { useState, useMemo, useCallback } from 'react';
import { PageHeader } from './components/PageHeader';
import { SearchBar } from './components/Search';
import { FilterChips } from './components/Filter';
import { SortSelect } from './components/Sort';
import { ActionsBar } from './components/Actions';
import { NotificationList } from './components/List';
import { NotificationDetail } from './components/Detail';
import { useNotificationsInfinite } from './hooks/useNotificationsInfinite';
import { useNotificationDelete } from './hooks/useNotificationDelete';
import type { TeacherNotificationDTO, FilterKind, SortMode } from './types';

export function TeacherNotifications() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<FilterKind>('all');
  const [sort, setSort] = useState<SortMode>('newest');
  const [selected, setSelected] = useState<TeacherNotificationDTO | null>(null);

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useNotificationsInfinite();

  const { mutate: deleteOne, isPending: isDeleting } = useNotificationDelete();

  const notifications = useMemo(() => {
    const allPages = data?.pages.flatMap((p) => p.items as TeacherNotificationDTO[]) ?? [];
    let result = allPages;

    if (filter !== 'all') {
      result = result.filter((n) => n.category === filter);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (n) =>
          n.title.toLowerCase().includes(term) ||
          (n.body ?? '').toLowerCase().includes(term),
      );
    }

    if (sort === 'newest') {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sort === 'oldest') {
      result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    } else if (sort === 'priority') {
      const order = { high: 0, medium: 1, low: 2 };
      result.sort((a, b) => (order[a.priority] ?? 0) - (order[b.priority] ?? 0));
    }

    return result;
  }, [data, filter, searchTerm, sort]);

  const deleteAll = useCallback(() => {
    notifications.forEach((n) => deleteOne(n.id));
  }, [notifications, deleteOne]);

  if (selected) {
    return (
      <div className="max-w-2xl mx-auto py-6 px-4">
        <NotificationDetail
          notification={selected}
          onBack={() => setSelected(null)}
          onDelete={(id) => {
            deleteOne(id);
            setSelected(null);
          }}
          isDeleting={isDeleting}
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-6 px-4">
      <div className="flex flex-col gap-4">
        <PageHeader />

        <div className="flex items-center justify-between flex-wrap gap-3">
          <SearchBar value={searchTerm} onChange={setSearchTerm} />
          <div className="flex items-center gap-2">
            <SortSelect value={sort} onChange={setSort} />
            <ActionsBar
              onDeleteAll={deleteAll}
              hasNotifications={notifications.length > 0}
            />
          </div>
        </div>

        <FilterChips value={filter} onChange={setFilter} />

        <NotificationList
          notifications={notifications}
          isLoading={isLoading}
          isFetchingNextPage={isFetchingNextPage}
          hasNextPage={hasNextPage}
          fetchNextPage={fetchNextPage}
          onDelete={(id) => deleteOne(id)}
          isDeleting={isDeleting}
          onItemClick={setSelected}
          searchTerm={searchTerm}
        />
      </div>
    </div>
  );
}
