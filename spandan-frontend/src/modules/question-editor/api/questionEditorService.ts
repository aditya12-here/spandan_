import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type { CreatedResponse } from '@/core/api/types';
import type { SavePayload, PublishPayload, PublishResponse } from '../types';

export const questionEditorService = {
  save(body: SavePayload, signal?: AbortSignal): Promise<CreatedResponse> {
    return apiClient
      .post<CreatedResponse>('/api/v1/question-generation/save', body, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },

  publish(body: PublishPayload, signal?: AbortSignal): Promise<PublishResponse> {
    return apiClient
      .post<PublishResponse>('/api/v1/question-generation/publish', body, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
