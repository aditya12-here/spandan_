import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type { CursorPage, Iso8601Date, ListParams } from '@/core/api/types';

export interface StudentMetricsDTO {
  accuracy: number;
  participation: number;
  averageResponseTimeMs: number;
  streak: number;
  correctCount: number;
  incorrectCount: number;
  notAnsweredCount: number;
}

export interface LeaderboardEntryDTO {
  rank: number;
  studentId: string;
  displayName: string;
  score: number;
  correctCount: number;
}

export interface AnalyticsService {
  metrics(studentId: string, signal?: AbortSignal): Promise<StudentMetricsDTO>;
  leaderboard(
    params: ListParams & { courseId?: string; limit?: number },
    signal?: AbortSignal,
  ): Promise<CursorPage<LeaderboardEntryDTO>>;
  historical(
    params: { studentId: string; from: Iso8601Date; to: Iso8601Date },
    signal?: AbortSignal,
  ): Promise<StudentMetricsDTO[]>;
}

export const studentAnalyticsService: AnalyticsService = {
  metrics(studentId, signal) {
    return apiClient
      .get<StudentMetricsDTO>(`/v1/analytics/students/${studentId}/metrics`, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  leaderboard(params, signal) {
    return apiClient
      .get<CursorPage<LeaderboardEntryDTO>>('/v1/analytics/leaderboard', {
        params,
        signal,
      })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  historical(params, signal) {
    return apiClient
      .get<StudentMetricsDTO[]>('/v1/analytics/historical', { params, signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
