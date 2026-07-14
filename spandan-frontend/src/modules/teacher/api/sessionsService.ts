import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type { CreatedResponse, Iso8601Date, ListParams, OffsetPage } from '@/core/api/types';

export interface SessionDTO {
  id: string;
  title: string;
  courseId: string;
  teacherId: string;
  startsAt: Iso8601Date;
  endsAt: Iso8601Date | null;
  status: 'draft' | 'scheduled' | 'live' | 'ended';
  questionCount: number;
}

export interface CurrentQuestionDTO {
  questionId: string;
  index: number;
  total: number;
  startedAt: Iso8601Date;
  endsAt: Iso8601Date | null;
}

export interface SessionsService {
  list(params: ListParams, signal?: AbortSignal): Promise<OffsetPage<SessionDTO>>;
  detail(id: string, signal?: AbortSignal): Promise<SessionDTO>;
  start(id: string, signal?: AbortSignal): Promise<SessionDTO>;
  end(id: string, signal?: AbortSignal): Promise<SessionDTO>;
  currentQuestion(id: string, signal?: AbortSignal): Promise<CurrentQuestionDTO>;
  create(body: Omit<SessionDTO, 'id' | 'status' | 'endsAt'>, signal?: AbortSignal): Promise<CreatedResponse>;
}

export const sessionsService: SessionsService = {
  list(params, signal) {
    return apiClient
      .get<OffsetPage<SessionDTO>>('/v1/sessions', { params, signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  detail(id, signal) {
    return apiClient
      .get<SessionDTO>(`/v1/sessions/${id}`, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  start(id, signal) {
    return apiClient
      .post<SessionDTO>(`/v1/sessions/${id}/start`, undefined, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  end(id, signal) {
    return apiClient
      .post<SessionDTO>(`/v1/sessions/${id}/end`, undefined, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  currentQuestion(id, signal) {
    return apiClient
      .get<CurrentQuestionDTO>(`/v1/sessions/${id}/current`, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  create(body, signal) {
    return apiClient
      .post<CreatedResponse>('/v1/sessions', body, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
