import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useHistoryFilters } from '../hooks/useHistoryFilters';

describe('useHistoryFilters', () => {
  it('returns default filters', () => {
    const { result } = renderHook(() => useHistoryFilters());
    expect(result.current.filters).toEqual({
      tab: 'all',
      search: '',
      dateFrom: undefined,
      dateTo: undefined,
      sessionId: undefined,
    });
  });

  it('setTab updates the tab', () => {
    const { result } = renderHook(() => useHistoryFilters());
    act(() => result.current.setTab('sessions'));
    expect(result.current.filters.tab).toBe('sessions');
  });

  it('setSearch updates the search string', () => {
    const { result } = renderHook(() => useHistoryFilters());
    act(() => result.current.setSearch('quiz'));
    expect(result.current.filters.search).toBe('quiz');
  });

  it('setDateRange updates dateFrom and dateTo', () => {
    const { result } = renderHook(() => useHistoryFilters());
    act(() => result.current.setDateRange('2026-01-01', '2026-01-31'));
    expect(result.current.filters.dateFrom).toBe('2026-01-01');
    expect(result.current.filters.dateTo).toBe('2026-01-31');
  });

  it('setSessionId updates the sessionId', () => {
    const { result } = renderHook(() => useHistoryFilters());
    act(() => result.current.setSessionId('sess-1'));
    expect(result.current.filters.sessionId).toBe('sess-1');
  });

  it('resetFilters restores defaults', () => {
    const { result } = renderHook(() => useHistoryFilters());
    act(() => {
      result.current.setTab('analytics');
      result.current.setSearch('test');
    });
    act(() => result.current.resetFilters());
    expect(result.current.filters).toEqual({
      tab: 'all',
      search: '',
      dateFrom: undefined,
      dateTo: undefined,
      sessionId: undefined,
    });
  });

  it('keeps other filter values unchanged when updating a single field', () => {
    const { result } = renderHook(() => useHistoryFilters());
    act(() => result.current.setSearch('math'));
    expect(result.current.filters.tab).toBe('all');
    expect(result.current.filters.dateFrom).toBeUndefined();
    expect(result.current.filters.sessionId).toBeUndefined();
  });
});
