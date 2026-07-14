import { useMemo, useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { cn } from '@/core/design-system/foundation/cn';
import { Input } from '@/core/design-system/components/Input';

/**
 * ContextSearch — screen-local client-side search.
 *
 * Filters an in-memory list by the user's query. No network calls.
 * Used inside dashboards / lists where the dataset is already loaded.
 */
export interface ContextSearchProps<T> {
  items: T[];
  matches: (item: T, query: string) => boolean;
  onFilteredChange?: (filtered: T[]) => void;
  placeholder?: string;
  debounceMs?: number;
  className?: string;
}

export function ContextSearch<T>({
  items,
  matches,
  onFilteredChange,
  placeholder = 'Search…',
  debounceMs = 200,
  className,
}: ContextSearchProps<T>) {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), debounceMs);
    return () => clearTimeout(t);
  }, [query, debounceMs]);

  const filtered = useMemo(() => {
    if (!debounced) return items;
    return items.filter((it) => matches(it, debounced));
  }, [items, debounced, matches]);

  useEffect(() => {
    onFilteredChange?.(filtered);
  }, [filtered, onFilteredChange]);

  return (
    <div className={cn('relative w-full max-w-md', className)}>
      <Search
        className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary"
        aria-hidden="true"
      />
      <Input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="pl-9"
        aria-label="Search"
      />
    </div>
  );
}