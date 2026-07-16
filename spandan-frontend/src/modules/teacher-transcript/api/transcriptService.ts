import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type { CreatedResponse } from './types';
import type { TranscriptDTO } from './types';

export const transcriptService = {
  fetch(sessionId: string, signal?: AbortSignal): Promise<TranscriptDTO> {
    return apiClient
      .get<TranscriptDTO>(`/api/v1/recordings/${sessionId}/transcript`, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },

  generateQuestions(body: { sessionId: string; transcriptId: string }, signal?: AbortSignal): Promise<CreatedResponse> {
    return apiClient
      .post<CreatedResponse>('/api/v1/question-generation/generate', body, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },

  generateResources(body: { sessionId: string; transcriptId: string }, signal?: AbortSignal): Promise<CreatedResponse> {
    return apiClient
      .post<CreatedResponse>('/api/v1/learning-support/generate', body, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
