import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type { Iso8601Date, OffsetPage } from '@/core/api/types';

export type AuditAction = 'session_created' | 'session_terminated' | 'admin_action' | 'question_published';
export type AuditTargetType = 'session' | 'question' | 'system';

export interface AuditLogEntry {
  id: string;
  action: AuditAction;
  actorName: string;
  actorId: string;
  targetType: AuditTargetType;
  targetId: string;
  detail: string;
  timestamp: Iso8601Date;
}

export interface AdminAuditService {
  list(page?: number, signal?: AbortSignal): Promise<OffsetPage<AuditLogEntry>>;
}

export const adminAuditService: AdminAuditService = {
  list(page = 1, signal) {
    return apiClient
      .get<OffsetPage<AuditLogEntry>>('/v1/admin/audit', { params: { page, pageSize: 20 }, signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
