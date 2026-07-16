import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type { Iso8601Date } from '@/core/api/types';

export function usePlatformMetrics(params: { from: Iso8601Date; to: Iso8601Date }) {
  return useQuery({
    queryKey: [...queryKeys.analytics.all, 'platform', params] as const,
    queryFn: ({ signal }) =>
      apiClient
        .get('/v1/admin/analytics/platform', { params, signal })
        .then((r) => r.data)
        .catch((err) => Promise.reject(normalizeApiError(err))),
    staleTime: 60_000,
  });
}