import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';

export interface BroadcastRequest {
  message: string;
  targetAll: boolean;
  targetSessionIds?: string[];
}

export interface BroadcastResponse {
  id: string;
  deliveredCount: number;
}

export interface AdminBroadcastService {
  send(body: BroadcastRequest, signal?: AbortSignal): Promise<BroadcastResponse>;
}

export const adminBroadcastService: AdminBroadcastService = {
  send(body, signal) {
    return apiClient
      .post<BroadcastResponse>('/v1/admin/announcements', body, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
