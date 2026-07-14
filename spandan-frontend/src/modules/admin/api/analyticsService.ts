import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type { CursorPage, Iso8601Date, ListParams } from '@/core/api/types';

export interface PlatformMetricDTO {
  key: string;
  label: string;
  value: number;
  delta: number;
  periodStart: Iso8601Date;
  periodEnd: Iso8601Date;
}

export interface AdminAnalyticsService {
  platformMetrics(
    params: { from: Iso8601Date; to: Iso8601Date },
    signal?: AbortSignal,
  ): Promise<PlatformMetricDTO[]>;
  userActivity(
    params: ListParams,
    signal?: AbortSignal,
  ): Promise<CursorPage<{ userId: string; lastActiveAt: Iso8601Date }>>;
}

export const adminAnalyticsService: AdminAnalyticsService = {
  platformMetrics(params, signal) {
    return apiClient
      .get<PlatformMetricDTO[]>('/v1/admin/analytics/platform', { params, signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  userActivity(params, signal) {
    return apiClient
      .get<CursorPage<{ userId: string; lastActiveAt: Iso8601Date }>>(
        '/v1/admin/analytics/user-activity',
        { params, signal },
      )
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
