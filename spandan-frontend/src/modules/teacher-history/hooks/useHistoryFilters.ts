import { useState, useCallback } from 'react';
import type { Iso8601Date } from '@/core/api/types';
import type { HistoryFilters, TimelineTab } from '../types';

const DEFAULT_FILTERS: HistoryFilters = {
  tab: 'all',
  search: '',
  dateFrom: undefined,
  dateTo: undefined,
  sessionId: undefined,
};

export function useHistoryFilters() {
  const [filters, setFilters] = useState<HistoryFilters>(DEFAULT_FILTERS);

  const setTab = useCallback((tab: TimelineTab) => {
    setFilters((prev) => ({ ...prev, tab }));
  }, []);

  const setSearch = useCallback((search: string) => {
    setFilters((prev) => ({ ...prev, search }));
  }, []);

  const setDateRange = useCallback(
    (dateFrom: Iso8601Date | undefined, dateTo: Iso8601Date | undefined) => {
      setFilters((prev) => ({ ...prev, dateFrom, dateTo }));
    },
    [],
  );

  const setSessionId = useCallback((sessionId: string | undefined) => {
    setFilters((prev) => ({ ...prev, sessionId }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  return {
    filters,
    setTab,
    setSearch,
    setDateRange,
    setSessionId,
    resetFilters,
  };
}
