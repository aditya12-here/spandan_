import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type { Iso8601Date } from '@/core/api/types';

export interface AdminSessionSummary {
  id: string;
  title: string;
  teacherName: string;
  cohortName: string;
  status: 'live' | 'ended';
  startedAt: Iso8601Date;
  duration: number;
}

export interface SessionMonitoringDTO {
  sessionId: string;
  connectedStudents: number;
  totalStudents: number;
  publishedQuestions: number;
  answeredQuestions: number;
  participationRate: number;
  connectionHealth: 'healthy' | 'degraded' | 'unstable';
}

export interface AdminSessionsService {
  listActive(signal?: AbortSignal): Promise<AdminSessionSummary[]>;
  monitoring(sessionId: string, signal?: AbortSignal): Promise<SessionMonitoringDTO>;
}

export const adminSessionsService: AdminSessionsService = {
  listActive(signal) {
    return apiClient
      .get<AdminSessionSummary[]>('/v1/admin/sessions?status=live', { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  monitoring(sessionId, signal) {
    return apiClient
      .get<SessionMonitoringDTO>(`/v1/admin/sessions/${sessionId}/monitoring`, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
