import { useState, useMemo } from 'react';
import { Search, CheckSquare, Square, Loader2, AlertCircle, Inbox } from 'lucide-react';
import type { OffsetPage } from '@/core/api/types';
import type { QuestionLibraryItem } from '../types';

interface QuestionSelectorProps {
  data: OffsetPage<QuestionLibraryItem> | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => void;
  selectedIds: string[];
  onSelect: (ids: string[]) => void;
}

export function QuestionSelector({
  data,
  isLoading,
  isError,
  error,
  refetch,
  selectedIds,
  onSelect,
}: QuestionSelectorProps) {
  const [search, setSearch] = useState('');

  const filteredItems = useMemo(() => {
    if (!data?.items) return [];
    if (!search.trim()) return data.items;
    const q = search.toLowerCase();
    return data.items.filter(
      (item) =>
        item.questionText.toLowerCase().includes(q) ||
        item.questionType.toLowerCase().includes(q),
    );
  }, [data, search]);

  const allVisibleSelected =
    filteredItems.length > 0 && filteredItems.every((item) => selectedIds.includes(item.id));

  const toggleAll = () => {
    if (allVisibleSelected) {
      onSelect(selectedIds.filter((id) => !filteredItems.some((item) => item.id === id)));
    } else {
      const newIds = [...selectedIds];
      for (const item of filteredItems) {
        if (!newIds.includes(item.id)) newIds.push(item.id);
      }
      onSelect(newIds);
    }
  };

  const toggleItem = (id: string) => {
    if (selectedIds.includes(id)) {
      onSelect(selectedIds.filter((i) => i !== id));
    } else {
      onSelect([...selectedIds, id]);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16" role="status">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Loading questions...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center" role="alert">
        <AlertCircle className="w-10 h-10 text-destructive mb-3" />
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
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center" role="status">
        <Inbox className="w-10 h-10 text-muted-foreground mb-3" />
        <p className="font-medium">No questions found</p>
        <p className="text-sm text-muted-foreground">
          Create questions in the Question Editor before publishing.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search questions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            aria-label="Search questions"
          />
        </div>
      </div>

      <div className="mb-3">
        <button
          onClick={toggleAll}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          aria-checked={allVisibleSelected}
          role="checkbox"
        >
          {allVisibleSelected ? (
            <CheckSquare className="w-4 h-4 text-primary" />
          ) : (
            <Square className="w-4 h-4" />
          )}
          {allVisibleSelected ? 'Deselect all' : 'Select all'}
        </button>
      </div>

      <ul className="space-y-2" role="listbox" aria-label="Available questions" aria-multiselectable="true">
        {filteredItems.map((item) => {
          const isSelected = selectedIds.includes(item.id);
          return (
            <li key={item.id}>
              <button
                onClick={() => toggleItem(item.id)}
                className={`w-full flex items-start gap-3 p-3 rounded-md border text-left transition-colors ${
                  isSelected
                    ? 'border-primary bg-primary/5'
                    : 'border-input hover:bg-muted/50'
                }`}
                role="option"
                aria-selected={isSelected}
              >
                {isSelected ? (
                  <CheckSquare className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                ) : (
                  <Square className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{item.questionText}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {item.questionType} &middot; Created {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      {data.total !== undefined && (
        <p className="text-xs text-muted-foreground mt-3">
          Showing {filteredItems.length} of {data.total} questions
        </p>
      )}

      <p className="text-sm text-muted-foreground mt-4">
        {selectedIds.length} question{selectedIds.length !== 1 ? 's' : ''} selected
      </p>
    </div>
  );
}
