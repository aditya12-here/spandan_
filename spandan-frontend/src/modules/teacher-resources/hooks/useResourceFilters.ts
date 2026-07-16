import { useState, useCallback, useMemo } from 'react';
import { useDebouncedValue } from '@/core/hooks/utility/useDebouncedValue';
import type { ResourceDTO, ResourceFilters } from '../types';

const DEBOUNCE_MS = 300;

export function useResourceFilters() {
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [type, setType] = useState<ResourceDTO['type'] | 'all'>('all');
  const [publishStatus, setPublishStatus] = useState<'draft' | 'published' | 'all'>('all');

  const debouncedSearch = useDebouncedValue(search, DEBOUNCE_MS);

  const filters: ResourceFilters = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      categoryId,
      type,
      publishStatus,
    }),
    [debouncedSearch, categoryId, type, publishStatus],
  );

  const resetFilters = useCallback(() => {
    setSearch('');
    setCategoryId(undefined);
    setType('all');
    setPublishStatus('all');
  }, []);

  return {
    search,
    setSearch,
    categoryId,
    setCategoryId,
    type,
    setType,
    publishStatus,
    setPublishStatus,
    filters,
    resetFilters,
  };
}
