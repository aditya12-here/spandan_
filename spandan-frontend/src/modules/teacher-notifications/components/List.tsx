import type { TeacherNotificationDTO } from '../types';
import { NotificationItem } from './Item';
import { EmptyState } from './Empty';
import { NotificationSkeleton } from './Skeleton';
import { Loader2 } from 'lucide-react';

interface NotificationListProps {
  notifications: TeacherNotificationDTO[];
  isLoading: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean | undefined;
  fetchNextPage: () => void;
  onDelete: (id: string) => void;
  isDeleting?: boolean;
  onItemClick: (n: TeacherNotificationDTO) => void;
  searchTerm?: string;
}

export function NotificationList({
  notifications,
  isLoading,
  isFetchingNextPage,
  hasNextPage,
  fetchNextPage,
  onDelete,
  isDeleting,
  onItemClick,
  searchTerm,
}: NotificationListProps) {
  if (isLoading) {
    return (
      <div>
        {Array.from({ length: 6 }).map((_, i) => (
          <NotificationSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!notifications.length) {
    return <EmptyState searchTerm={searchTerm} />;
  }

  return (
    <div>
      {notifications.map((n) => (
        <NotificationItem
          key={n.id}
          notification={n}
          onDelete={onDelete}
          isDeleting={isDeleting}
          onClick={onItemClick}
        />
      ))}

      {isFetchingNextPage && (
        <div className="flex justify-center py-4">
          <Loader2 size={18} className="animate-spin text-text-tertiary" />
        </div>
      )}

      {hasNextPage && !isFetchingNextPage && (
        <div className="flex justify-center py-4">
          <button
            className="text-body-sm text-brand-primary hover:underline bg-transparent border-none cursor-pointer"
            onClick={() => fetchNextPage()}
          >
            Load more
          </button>
        </div>
      )}
    </div>
  );
}
