import { Inbox, SearchX } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface LibraryEmptyStateProps {
  hasActiveFilters: boolean;
  onReset: () => void;
}

export function LibraryEmptyState({ hasActiveFilters, onReset }: LibraryEmptyStateProps) {
  const navigate = useNavigate();

  if (hasActiveFilters) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center" role="status">
        <SearchX className="w-12 h-12 text-muted-foreground mb-3" />
        <p className="font-medium">No matching questions</p>
        <p className="text-sm text-muted-foreground mt-1">
          Try different search terms or filters.
        </p>
        <button
          onClick={onReset}
          className="mt-4 px-4 py-2 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
        >
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center" role="status">
      <Inbox className="w-12 h-12 text-muted-foreground mb-3" />
      <p className="font-medium">Your question library is empty</p>
      <p className="text-sm text-muted-foreground mt-1">
        Published questions will appear here automatically.
      </p>
      <button
        onClick={() => navigate('/teacher/publish')}
        className="mt-4 px-4 py-2 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
      >
        Go to Publish Quiz
      </button>
    </div>
  );
}
