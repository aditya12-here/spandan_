import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type { OffsetPage, ListParams } from '@/core/api/types';
import type { QuestionLibraryItem } from '../types';

export interface QuestionLibraryService {
  list(params: ListParams, signal?: AbortSignal): Promise<OffsetPage<QuestionLibraryItem>>;
}

export const questionLibraryService: QuestionLibraryService = {
  list(params, signal) {
    return apiClient
      .get<OffsetPage<QuestionLibraryItem>>('/v1/questions/library', { params, signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
