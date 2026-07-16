import type { OffsetPage } from '@/core/api/types';
import type { QuestionLibraryItem } from '@/modules/publish-quiz/types';
import { QuestionCard } from './QuestionCard';
import { LibraryEmptyState } from './LibraryEmptyState';

interface QuestionGridProps {
  data: OffsetPage<QuestionLibraryItem> | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => void;
  selectedIds: string[];
  hasActiveFilters: boolean;
  onToggleSelect: (id: string) => void;
  onReuse: (id: string) => void;
  onDelete: (id: string) => void;
}

export function QuestionGrid({
  data,
  isLoading,
  isError,
  error,
  refetch,
  selectedIds,
  hasActiveFilters,
  onToggleSelect,
  onReuse,
  onDelete,
}: QuestionGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" role="status" aria-label="Loading questions">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-input bg-card p-4 animate-pulse">
            <div className="h-4 bg-muted rounded w-3/4 mb-3" />
            <div className="h-3 bg-muted rounded w-1/4 mb-2" />
            <div className="h-3 bg-muted rounded w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center" role="alert">
        <p className="text-destructive font-medium">Failed to load questions</p>
        <p className="text-sm text-muted-foreground mb-4">{error?.message ?? 'An unexpected error occurred.'}</p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!data || data.items.length === 0) {
    return <LibraryEmptyState hasActiveFilters={hasActiveFilters} onReset={() => {}} />;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {data.items.map((question) => (
        <QuestionCard
          key={question.id}
          question={question}
          isSelected={selectedIds.includes(question.id)}
          onToggleSelect={onToggleSelect}
          onReuse={onReuse}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
