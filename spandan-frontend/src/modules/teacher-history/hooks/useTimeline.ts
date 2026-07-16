import { useMemo } from 'react';
import { useSessionsList } from '@/modules/teacher/api';
import type { TimelineItem } from '../types';

const PAGE_SIZE = 20;

interface UseTimelineOptions {
  page?: number;
  search?: string;
  sessionId?: string;
}

export function useTimeline({ page = 1, search, sessionId }: UseTimelineOptions = {}) {
  const sessionsQuery = useSessionsList({
    page,
    pageSize: PAGE_SIZE,
    sortBy: 'createdAt',
    sortDir: 'desc',
  });

  const items = useMemo<TimelineItem[]>(() => {
    const sessions = sessionsQuery.data?.items ?? [];
    return sessions.map(
      (session): TimelineItem => ({
        id: session.id,
        type: 'session_ended',
        title: session.title ?? 'Session',
        description: `Session ended with ${session.questionCount} questions`,
        timestamp: session.endsAt ?? session.startsAt,
        sessionId: session.id,
        sessionTitle: session.title ?? 'Untitled Session',
        metrics: {
          totalQuestions: session.questionCount,
          averageAccuracy: 0,
          participationRate: 0,
        },
      }),
    );
  }, [sessionsQuery.data]);

  const filteredItems = useMemo(() => {
    let result = items;

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.sessionTitle.toLowerCase().includes(q),
      );
    }

    if (sessionId) {
      result = result.filter((item) => item.sessionId === sessionId);
    }

    return result;
  }, [items, search, sessionId]);

  const totalPages = sessionsQuery.data
    ? Math.ceil(sessionsQuery.data.total / PAGE_SIZE)
    : 0;

  return {
    items: filteredItems,
    totalItems: sessionsQuery.data?.total ?? 0,
    totalPages,
    currentPage: page,
    isLoading: sessionsQuery.isLoading,
    isError: sessionsQuery.isError,
    error: sessionsQuery.error,
    refetch: sessionsQuery.refetch,
  };
}
