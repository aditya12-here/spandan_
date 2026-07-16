import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type { StudentAnalyticsDetailDTO, StudentTrendPoint } from '../types';

export interface AnalyticsDetailService {
  detail(studentId: string, signal?: AbortSignal): Promise<StudentAnalyticsDetailDTO>;
  trends(
    studentId: string,
    period: string,
    signal?: AbortSignal,
  ): Promise<StudentTrendPoint[]>;
}

export const analyticsDetailService: AnalyticsDetailService = {
  detail(studentId, signal) {
    return apiClient
      .get<StudentAnalyticsDetailDTO>(`/v1/analytics/students/${studentId}/detail`, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  trends(studentId, period, signal) {
    return apiClient
      .get<StudentTrendPoint[]>(`/v1/analytics/students/${studentId}/trends`, {
        params: { period },
        signal,
      })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
