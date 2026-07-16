import { Button } from '@/core/design-system/components/Button';
import { TimelineItem } from './TimelineItem';
import { TimelineEmptyState } from './TimelineEmptyState';
import { TimelineSkeleton } from './TimelineSkeleton';
import type { TimelineItem as TimelineItemType } from '../types';

interface TimelineViewProps {
  items: TimelineItemType[];
  isLoading: boolean;
  isError: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
}

function TimelineView({ items, isLoading, isError, hasMore, onLoadMore }: TimelineViewProps) {
  if (isLoading) {
    return <TimelineSkeleton />;
  }

  if (isError) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">Failed to load history. Please try again.</p>
      </div>
    );
  }

  if (items.length === 0) {
    return <TimelineEmptyState />;
  }

  return (
    <div>
      <div className="border-l-2 border-gray-200 dark:border-gray-700 ml-4">
        {items.map((item) => (
          <TimelineItem key={item.id} item={item} />
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center mt-6">
          <Button variant="outline" onClick={onLoadMore}>
            Load More
          </Button>
        </div>
      )}
    </div>
  );
}

export { TimelineView };
