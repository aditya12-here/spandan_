import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import type { QuestionType } from '@/modules/teacher-question-generation/api/types';

export interface LibraryFilters {
  search: string;
  questionType: QuestionType | null;
  dateFrom: string;
  dateTo: string;
  page: number;
  pageSize: number;
}

const DEBOUNCE_MS = 300;

export function useLibraryFilters(defaultPageSize = 12) {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [questionType, setQuestionType] = useState<QuestionType | null>(null);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = defaultPageSize;
  const debounceTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => setDebouncedSearch(search), DEBOUNCE_MS);
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [search]);

  const setFilterType = useCallback((type: QuestionType | null) => {
    setQuestionType(type);
    setPage(1);
  }, []);

  const setDateRange = useCallback((from: string, to: string) => {
    setDateFrom(from);
    setDateTo(to);
    setPage(1);
  }, []);

  const goToPage = useCallback((p: number) => {
    setPage(p);
  }, []);

  const resetFilters = useCallback(() => {
    setSearch('');
    setDebouncedSearch('');
    setQuestionType(null);
    setDateFrom('');
    setDateTo('');
    setPage(1);
  }, []);

  const hasActiveFilters = useMemo(
    () => debouncedSearch !== '' || questionType !== null || dateFrom !== '' || dateTo !== '',
    [debouncedSearch, questionType, dateFrom, dateTo],
  );

  const queryParams = useMemo(() => {
    const filter: Record<string, string | boolean> = {};
    if (questionType) filter.questionType = questionType;
    if (dateFrom) filter.dateFrom = dateFrom;
    if (dateTo) filter.dateTo = dateTo;

    return {
      page,
      pageSize,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      ...(Object.keys(filter).length > 0 ? { filter } : {}),
    };
  }, [page, pageSize, debouncedSearch, questionType, dateFrom, dateTo]);

  return {
    search,
    debouncedSearch,
    questionType,
    dateFrom,
    dateTo,
    page,
    pageSize,
    hasActiveFilters,
    queryParams,
    setSearch,
    setFilterType,
    setDateRange,
    goToPage,
    resetFilters,
  } as const;
}
