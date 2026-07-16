import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type { Iso8601Date } from '@/core/api/types';

export type IncidentType = 'question_delivery_failure' | 'websocket_failure' | 'service_failure' | 'sync_issue';
export type IncidentSeverity = 'critical' | 'warning' | 'info';

export interface IncidentEntry {
  id: string;
  type: IncidentType;
  message: string;
  service: string;
  severity: IncidentSeverity;
  timestamp: Iso8601Date;
  resolvedAt: Iso8601Date | null;
}

export interface IncidentsResponse {
  items: IncidentEntry[];
  total: number;
}

export interface AdminIncidentsService {
  list(signal?: AbortSignal): Promise<IncidentsResponse>;
}

export const adminIncidentsService: AdminIncidentsService = {
  list(signal) {
    return apiClient
      .get<IncidentsResponse>('/v1/admin/incidents', { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
