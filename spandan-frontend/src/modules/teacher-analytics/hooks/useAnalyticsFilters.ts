import { useState, useCallback, useMemo } from 'react';

export interface CategoryFilterState {
  accuracyCategory: 'all' | 'high' | 'medium' | 'low';
  participationCategory: 'all' | 'high' | 'medium' | 'low';
}

const DEFAULT_FILTERS: CategoryFilterState = {
  accuracyCategory: 'all',
  participationCategory: 'all',
};

export function useAnalyticsFilters(debounceMs = 300) {
  const [filters, setFilters] = useState<CategoryFilterState>(DEFAULT_FILTERS);
  const [pendingFilters, setPendingFilters] = useState<CategoryFilterState>(DEFAULT_FILTERS);

  const applyFilters = useCallback(() => {
    setFilters(pendingFilters);
  }, [pendingFilters]);

  const updateFilter = useCallback((updated: CategoryFilterState) => {
    setPendingFilters(updated);
    setTimeout(() => {
      setFilters(updated);
    }, debounceMs);
  }, [debounceMs]);

  const resetFilters = useCallback(() => {
    setPendingFilters(DEFAULT_FILTERS);
    setFilters(DEFAULT_FILTERS);
  }, []);

  return useMemo(
    () => ({
      filters,
      pendingFilters,
      updateFilter,
      applyFilters,
      resetFilters,
    }),
    [filters, pendingFilters, updateFilter, applyFilters, resetFilters],
  );
}
