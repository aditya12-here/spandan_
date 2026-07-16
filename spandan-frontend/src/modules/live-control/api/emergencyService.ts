import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';

export type EmergencyReason =
  | 'PLATFORM_FAILURE'
  | 'SECURITY_INCIDENT'
  | 'INCORRECT_SESSION'
  | 'INSTITUTIONAL_EMERGENCY';

export interface EmergencyTerminationRequest {
  sessionId: string;
  reason: EmergencyReason;
  note?: string;
}

export interface EmergencyTerminationResponse {
  sessionId: string;
  terminatedAt: string;
}

export interface AdminEmergencyService {
  terminate(body: EmergencyTerminationRequest, signal?: AbortSignal): Promise<EmergencyTerminationResponse>;
}

export const adminEmergencyService: AdminEmergencyService = {
  terminate(body, signal) {
    return apiClient
      .post<EmergencyTerminationResponse>(`/v1/admin/sessions/${body.sessionId}/emergency-end`, body, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
