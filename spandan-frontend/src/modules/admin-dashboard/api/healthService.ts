import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';

export interface HealthServiceEntry {
  name: string;
  status: 'UP' | 'DOWN' | 'DEGRADED';
  lastUpdated: string;
}

export interface HealthResponse {
  services: HealthServiceEntry[];
  summary: 'UP' | 'DOWN' | 'DEGRADED';
}

export interface AdminHealthService {
  health(signal?: AbortSignal): Promise<HealthResponse>;
}

export const adminHealthService: AdminHealthService = {
  health(signal) {
    return apiClient
      .get<HealthResponse>('/v1/admin/health', { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
