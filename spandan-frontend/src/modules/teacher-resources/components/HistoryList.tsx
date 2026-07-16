import { Skeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { Button } from '@/core/design-system/components/Button';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { History } from 'lucide-react';
import { HistoryItem } from './HistoryItem';
import type { ResourceVersionDTO } from '../types';

interface HistoryListProps {
  entries: ResourceVersionDTO[] | undefined;
  isLoading: boolean;
  error: Error | null;
  onRetry?: () => void;
}

export function HistoryList({
  entries,
  isLoading,
  error,
  onRetry,
}: HistoryListProps) {
  if (error) {
    return (
      <ErrorBanner
        title="Failed to load history"
        description={error.message}
        retry={onRetry ? <Button variant="outline" size="sm" onClick={onRetry}>Retry</Button> : undefined}
      />
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (!entries || entries.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="No changes recorded"
        description="No resource changes recorded for this session."
      />
    );
  }

  return (
    <div>
      {entries.map((entry) => (
        <HistoryItem key={entry.id} entry={entry} />
      ))}
    </div>
  );
}
