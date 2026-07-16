/**
 * Central Query Key Factory.
 *
 * Decision D-3 + D-12. Every TanStack Query cache key in the app
 * originates here. Mutations invalidate by semantic name.
 *
 * Pattern: `queryKeys.<area>.<entity>(args)` returns a readonly tuple.
 * TanStack Query uses tuple identity for cache hits.
 */

import type { CursorPage, Iso8601Date, ListParams, OffsetPage } from '@/core/api/types';

/* -------------------------------------------------------------------------- */
/*  Auth                                                                      */
/* -------------------------------------------------------------------------- */
export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    profile: (userId: string | undefined) =>
      userId
        ? ([...queryKeys.auth.all, 'profile', userId] as const)
        : ([...queryKeys.auth.all, 'profile', 'anonymous'] as const),
  },

  /* ---------------------------------------------------------------------- */
  /*  Analytics                                                              */
  /* ---------------------------------------------------------------------- */
  analytics: {
    all: ['analytics'] as const,
    student: (studentId: string) =>
      [...queryKeys.analytics.all, 'student', studentId] as const,
    studentSummary: (studentId: string) =>
      [...queryKeys.analytics.student(studentId), 'summary'] as const,
    studentDetail: (studentId: string) =>
      [...queryKeys.analytics.student(studentId), 'detail'] as const,
    studentTrends: (studentId: string, period: string) =>
      [...queryKeys.analytics.student(studentId), 'trends', period] as const,
    leaderboard: (params: { courseId?: string; limit?: number } = {}) =>
      [...queryKeys.analytics.all, 'leaderboard', params] as const,
    historical: (params: { studentId: string; from: Iso8601Date; to: Iso8601Date }) =>
      [
        ...queryKeys.analytics.student(params.studentId),
        'historical',
        params.from,
        params.to,
      ] as const,
  },

  /* ---------------------------------------------------------------------- */
  /*  Polling / Quiz                                                         */
  /* ---------------------------------------------------------------------- */
  polling: {
    all: ['polling'] as const,
    sessions: {
      list: (params: ListParams = {}) => [...queryKeys.polling.all, 'sessions', params] as const,
      detail: (sessionId: string) =>
        [...queryKeys.polling.all, 'sessions', sessionId] as const,
      currentQuestion: (sessionId: string) =>
        [...queryKeys.polling.all, 'sessions', sessionId, 'current'] as const,
    },
  },

  /* ---------------------------------------------------------------------- */
  /*  Question Review                                                        */
  /* -------------------------------------------------------------------------- */
  review: {
    all: ['review'] as const,
    queue: () => [...queryKeys.review.all, 'queue'] as const,
    detail: (reviewId: string) => [...queryKeys.review.all, 'detail', reviewId] as const,
  },

  /* ---------------------------------------------------------------------- */
  /*  Notifications                                                          */
  /* ---------------------------------------------------------------------- */
  notifications: {
    all: ['notifications'] as const,
    list: (params: ListParams = {}) =>
      [...queryKeys.notifications.all, 'list', params] as const,
    unreadCount: () => [...queryKeys.notifications.all, 'unread-count'] as const,
  },

  /* ---------------------------------------------------------------------- */
  /*  Question Library                                                       */
  /* ---------------------------------------------------------------------- */
  library: {
    all: ['library'] as const,
    list: (params: ListParams = {}) => [...queryKeys.library.all, 'list', params] as const,
    detail: (questionId: string) => [...queryKeys.library.all, 'detail', questionId] as const,
  },

  /* ---------------------------------------------------------------------- */
  /*  Teacher History                                                        */
  /* ---------------------------------------------------------------------- */
  teacherHistory: {
    all: ['teacher-history'] as const,
    timeline: (params: Record<string, unknown> = {}) =>
      [...queryKeys.teacherHistory.all, 'timeline', params] as const,
    sessionEvents: (sessionId: string) =>
      [...queryKeys.teacherHistory.all, 'session-events', sessionId] as const,
  },

  /* ---------------------------------------------------------------------- */
  /*  Learning Support                                                       */
  /* ---------------------------------------------------------------------- */
  learningSupport: {
    all: ['learning-support'] as const,
    notes: (sessionId: string) => [...queryKeys.learningSupport.all, 'notes', sessionId] as const,
    discussions: (sessionId: string) => [...queryKeys.learningSupport.all, 'discussions', sessionId] as const,
    resources: (sessionId: string) => [...queryKeys.learningSupport.all, 'resources', sessionId] as const,
    repeat: (sessionId: string) => [...queryKeys.learningSupport.all, 'repeat', sessionId] as const,
      teacherInterventions: {
        all: ['learning-support', 'teacher-interventions'] as const,
        publish: (sessionId: string) =>
          [...queryKeys.learningSupport.teacherInterventions.all, 'publish', sessionId] as const,
        acknowledgements: (sessionId: string) =>
          [...queryKeys.learningSupport.teacherInterventions.all, 'acknowledgements', sessionId] as const,
        effectiveness: (sessionId: string) =>
          [...queryKeys.learningSupport.teacherInterventions.all, 'effectiveness', sessionId] as const,
      },
      teacherResources: {
        all: ['learning-support', 'teacher-resources'] as const,
        list: (sessionId: string, filters?: Record<string, unknown>) =>
          [...queryKeys.learningSupport.teacherResources.all, 'list', sessionId, filters] as const,
        detail: (resourceId: string) =>
          [...queryKeys.learningSupport.teacherResources.all, 'detail', resourceId] as const,
        categories: () =>
          [...queryKeys.learningSupport.teacherResources.all, 'categories'] as const,
        publishStatus: (sessionId: string) =>
          [...queryKeys.learningSupport.teacherResources.all, 'publish-status', sessionId] as const,
        history: (sessionId: string) =>
          [...queryKeys.learningSupport.teacherResources.all, 'history', sessionId] as const,
        historyDetail: (resourceId: string) =>
          [...queryKeys.learningSupport.teacherResources.all, 'history', resourceId] as const,
      },
    },
};

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

/** Build a stable key from page index. */
export const pageKey = (page: number, size: number) => [page, size] as const;

/** Build a stable key from cursor. */
export const cursorKey = (cursor: string | null) => [cursor] as const;

/** Type alias: a page result for a given DTO. */
export type PageOf<T> = OffsetPage<T> | CursorPage<T>;

/**
 * Invalidate all queries under a top-level namespace.
 *
 * Decision D-12. Prefer this over wildcards; wildcards thrash the cache.
 */
export function invalidateAll(): readonly unknown[] {
  return [] as const;
}