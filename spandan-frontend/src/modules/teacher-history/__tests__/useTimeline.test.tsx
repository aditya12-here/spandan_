import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useTimeline } from '../hooks/useTimeline';

const mockSessionsResult = vi.fn();

vi.mock('@/modules/teacher/api', () => ({
  useSessionsList: (...args: unknown[]) => mockSessionsResult(...args),
}));

describe('useTimeline', () => {
  beforeEach(() => {
    mockSessionsResult.mockReset();
  });

  it('returns loading state when sessions are loading', () => {
    mockSessionsResult.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    const { result } = renderHook(() => useTimeline());

    expect(result.current.isLoading).toBe(true);
    expect(result.current.items).toEqual([]);
  });

  it('returns error state when sessions fail', () => {
    mockSessionsResult.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('API error'),
      refetch: vi.fn(),
    });

    const { result } = renderHook(() => useTimeline());

    expect(result.current.isError).toBe(true);
    expect(result.current.error).toBeInstanceOf(Error);
  });

  it('returns empty items when no sessions', () => {
    mockSessionsResult.mockReturnValue({
      data: { items: [], total: 0, page: 1, pageSize: 20 },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    const { result } = renderHook(() => useTimeline());

    expect(result.current.items).toEqual([]);
    expect(result.current.totalItems).toBe(0);
    expect(result.current.totalPages).toBe(0);
  });

  it('maps sessions to timeline items', () => {
    mockSessionsResult.mockReturnValue({
      data: {
        items: [
          {
            id: 's1',
            title: 'Math Quiz',
            courseId: 'c1',
            teacherId: 't1',
            startsAt: '2026-07-14T10:00:00Z',
            endsAt: '2026-07-14T11:00:00Z',
            status: 'ended',
            questionCount: 10,
          },
          {
            id: 's2',
            title: 'Science Quiz',
            courseId: 'c1',
            teacherId: 't1',
            startsAt: '2026-07-13T09:00:00Z',
            endsAt: '2026-07-13T10:00:00Z',
            status: 'ended',
            questionCount: 5,
          },
        ],
        total: 2,
        page: 1,
        pageSize: 20,
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    const { result } = renderHook(() => useTimeline());

    expect(result.current.items).toHaveLength(2);
    expect(result.current.items[0]).toMatchObject({
      id: 's1',
      type: 'session_ended',
      title: 'Math Quiz',
      sessionId: 's1',
    });
    expect('metrics' in result.current.items[0]).toBe(true);
    expect(result.current.items[1].id).toBe('s2');
  });

  it('filters items by search query', () => {
    mockSessionsResult.mockReturnValue({
      data: {
        items: [
          {
            id: 's1',
            title: 'Math Quiz',
            courseId: 'c1',
            teacherId: 't1',
            startsAt: '2026-07-14T10:00:00Z',
            endsAt: '2026-07-14T11:00:00Z',
            status: 'ended',
            questionCount: 10,
          },
          {
            id: 's2',
            title: 'Science Quiz',
            courseId: 'c1',
            teacherId: 't1',
            startsAt: '2026-07-13T09:00:00Z',
            endsAt: '2026-07-13T10:00:00Z',
            status: 'ended',
            questionCount: 5,
          },
        ],
        total: 2,
        page: 1,
        pageSize: 20,
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    const { result } = renderHook(() => useTimeline({ search: 'math' }));

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].id).toBe('s1');
  });

  it('filters items by sessionId', () => {
    mockSessionsResult.mockReturnValue({
      data: {
        items: [
          {
            id: 's1',
            title: 'Math Quiz',
            courseId: 'c1',
            teacherId: 't1',
            startsAt: '2026-07-14T10:00:00Z',
            endsAt: '2026-07-14T11:00:00Z',
            status: 'ended',
            questionCount: 10,
          },
          {
            id: 's2',
            title: 'Science Quiz',
            courseId: 'c1',
            teacherId: 't1',
            startsAt: '2026-07-13T09:00:00Z',
            endsAt: '2026-07-13T10:00:00Z',
            status: 'ended',
            questionCount: 5,
          },
        ],
        total: 2,
        page: 1,
        pageSize: 20,
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    const { result } = renderHook(() => useTimeline({ sessionId: 's2' }));

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].id).toBe('s2');
  });

  it('computes totalPages correctly', () => {
    mockSessionsResult.mockReturnValue({
      data: {
        items: Array.from({ length: 5 }, (_, i) => ({
          id: `s${i}`,
          title: `Session ${i}`,
          courseId: 'c1',
          teacherId: 't1',
          startsAt: '2026-07-14T10:00:00Z',
          endsAt: '2026-07-14T11:00:00Z',
          status: 'ended',
          questionCount: 5,
        })),
        total: 45,
        page: 1,
        pageSize: 20,
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    const { result } = renderHook(() => useTimeline({ page: 1 }));

    expect(result.current.totalPages).toBe(3);
    expect(result.current.currentPage).toBe(1);
  });
});
