/**
 * Query key factory â€” single source for every cache key.
 *
 * Decision D-16. Each feature scopes its keys under a top-level name.
 * Barrel consumers import only what they need.
 *
 * Pattern: `queryKeys.<area>.<entity>(args)` returns a readonly tuple.
 * TanStack Query uses tuple identity for cache hits.
 */

import type {
  CursorPage,
  Iso8601Date,
  ListParams,
  OffsetPage,
} from './types';

/* -------------------------------------------------------------------------- */
/*  Auth                                                                      */
/* -------------------------------------------------------------------------- */
export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    /** Profile query key. Only build when userId is known; use a disabled
     *  sentinel key otherwise to keep TanStack Query happy. */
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
    leaderboard: (params: { courseId?: string; limit?: number } = {}) =>
      [...queryKeys.analytics.all, 'leaderboard', params] as const,
    historical: (params: { studentId: string; from: Iso8601Date; to: Iso8601Date }) =>
      [
        ...queryKeys.analytics.student(params.studentId),
        'historical',
        params.from,
        params.to,
      ] as const,
    classroom: (id: string) => [...queryKeys.analytics.all, 'classroom', id] as const,
    classroomStudents: (id: string) => [...queryKeys.analytics.classroom(id), 'students'] as const,
    classroomDistribution: (id: string) => [...queryKeys.analytics.classroom(id), 'distribution'] as const,
    classroomTrends: (id: string) => [...queryKeys.analytics.classroom(id), 'trends'] as const,
    classroomCohortHistory: (id: string) => [...queryKeys.analytics.classroom(id), 'cohort-history'] as const,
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
    infinite: (limit = 20) =>
      [...queryKeys.notifications.all, 'infinite', limit] as const,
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
  /*  Publish Quiz                                                            */
  /* ---------------------------------------------------------------------- */
  publish: {
    all: ['publish'] as const,
    toSession: (sessionId: string) => [...queryKeys.publish.all, 'session', sessionId] as const,
  },

  /* ---------------------------------------------------------------------- */
  /*  Students                                                               */
  /* ---------------------------------------------------------------------- */
  students: {
    all: ['students'] as const,
    classroom: (id: string) => ['students', 'classroom', id] as const,
    detail: (studentId: string) => ['students', 'detail', studentId] as const,
    summary: (studentId: string) =>
      ['students', 'detail', studentId, 'summary'] as const,
    cohortHistory: (studentId: string) =>
      ['students', 'detail', studentId, 'cohort-history'] as const,
  },

  /* ---------------------------------------------------------------------- */
  /*  Question Generation                                                    */
  /* ---------------------------------------------------------------------- */
  questionGeneration: {
    all: ['question-generation'] as const,
    set: (id: string) =>
      [...queryKeys.questionGeneration.all, 'set', id] as const,
    status: (id: string) =>
      [...queryKeys.questionGeneration.all, 'status', id] as const,
    list: (params: ListParams = {}) =>
      [...queryKeys.questionGeneration.all, 'list', params] as const,
  },

  /* ---------------------------------------------------------------------- */
  /*  Transcript                                                              */
  /* ---------------------------------------------------------------------- */
  transcript: {
    all: ['transcript'] as const,
    segments: (sessionId: string) =>
      [...queryKeys.transcript.all, 'segments', sessionId] as const,
    search: (sessionId: string, q: string) =>
      [...queryKeys.transcript.all, 'search', sessionId, q] as const,
  },

  /* ---------------------------------------------------------------------- */
  /*  Live Monitoring                                                         */
  /* ---------------------------------------------------------------------- */
  liveMonitoring: {
    all: ['live-monitoring'] as const,
    session: (sessionId: string) =>
      [...queryKeys.liveMonitoring.all, 'session', sessionId] as const,
    attendance: (sessionId: string) =>
      [...queryKeys.liveMonitoring.all, 'attendance', sessionId] as const,
    leaderboard: (sessionId: string) =>
      [...queryKeys.liveMonitoring.all, 'leaderboard', sessionId] as const,
  },

  /* ---------------------------------------------------------------------- */
  /*  Admin Dashboard                                                         */
  /* ---------------------------------------------------------------------- */
  admin: {
    all: ['admin'] as const,
    health: () => [...queryKeys.admin.all, 'health'] as const,
  },

  /* ---------------------------------------------------------------------- */
  /*  Live Control                                                            */
  /* ---------------------------------------------------------------------- */
  liveControl: {
    all: ['live-control'] as const,
    sessions: () => [...queryKeys.liveControl.all, 'sessions', 'active'] as const,
    monitoring: (sessionId: string) => [...queryKeys.liveControl.all, 'monitoring', sessionId] as const,
    health: () => [...queryKeys.liveControl.all, 'health'] as const,
    incidents: () => [...queryKeys.liveControl.all, 'incidents'] as const,
    audit: (page: number) => [...queryKeys.liveControl.all, 'audit', page] as const,
  },

  /* ---------------------------------------------------------------------- */
  /*  Evaluation Profiles                                                    */
  /* ---------------------------------------------------------------------- */
  evaluationProfiles: {
    all: ['evaluation-profiles'] as const,
    list: () => [...queryKeys.evaluationProfiles.all, 'list'] as const,
    detail: (id: string) => [...queryKeys.evaluationProfiles.all, 'detail', id] as const,
    metrics: () => [...queryKeys.evaluationProfiles.all, 'metrics'] as const,
  },

  /* ---------------------------------------------------------------------- */
  /*  Question Editor                                                         */
  /* ---------------------------------------------------------------------- */
  questions: {
    all: ['questions'] as const,
    list: (params: Record<string, unknown> = {}) =>
      [...queryKeys.questions.all, 'list', params] as const,
    detail: (id: string) => [...queryKeys.questions.all, 'detail', id] as const,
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