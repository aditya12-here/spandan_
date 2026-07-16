import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type { PublishQuestionsRequest, PublishQuestionsResponse } from '../types';

export interface PublishService {
  publish(
    sessionId: string,
    body: PublishQuestionsRequest,
    signal?: AbortSignal,
  ): Promise<PublishQuestionsResponse>;
}

export const publishService: PublishService = {
  publish(sessionId, body, signal) {
    return apiClient
      .post<PublishQuestionsResponse>(`/v1/quiz/${sessionId}/questions`, body, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
