import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type { DeleteResponse } from '../types';

export interface QuestionLibraryService {
  delete(id: string): Promise<DeleteResponse>;
}

export const questionLibraryService: QuestionLibraryService = {
  delete(id) {
    return apiClient
      .delete<DeleteResponse>(`/v1/questions/library/${id}`)
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
