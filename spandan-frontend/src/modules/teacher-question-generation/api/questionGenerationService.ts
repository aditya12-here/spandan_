import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type { CreatedResponse } from '@/core/api/types';
import type {
  GenerateRequest,
  QuestionSetDTO,
  StatusResponse,
} from './types';

export const questionGenerationService = {
  generate(body: GenerateRequest, signal?: AbortSignal): Promise<CreatedResponse> {
    return apiClient
      .post<CreatedResponse>('/api/v1/question-generation/generate', body, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },

  status(setId: string, signal?: AbortSignal): Promise<StatusResponse> {
    return apiClient
      .get<StatusResponse>(`/api/v1/question-generation/${setId}/status`, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },

  set(setId: string, signal?: AbortSignal): Promise<QuestionSetDTO> {
    return apiClient
      .get<QuestionSetDTO>(`/api/v1/question-generation/${setId}`, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },

  save(setId: string, signal?: AbortSignal): Promise<void> {
    return apiClient
      .post(`/api/v1/question-generation/${setId}/save`, undefined, { signal })
      .then(() => undefined)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },

  publish(setId: string, signal?: AbortSignal): Promise<void> {
    return apiClient
      .post(`/api/v1/question-generation/${setId}/publish`, undefined, { signal })
      .then(() => undefined)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },

  regenerate(setId: string, signal?: AbortSignal): Promise<void> {
    return apiClient
      .post(`/api/v1/question-generation/${setId}/regenerate`, undefined, { signal })
      .then(() => undefined)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },

  delete(setId: string, signal?: AbortSignal): Promise<void> {
    return apiClient
      .delete(`/api/v1/question-generation/${setId}`, { signal })
      .then(() => undefined)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
