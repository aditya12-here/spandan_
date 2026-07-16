import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type {
  EvaluationProfileDTO,
  EvaluationMetricDTO,
  CreateProfileRequest,
} from '../types';

const BASE = '/v1/analytics/evaluation-profiles';

/** List all evaluation profiles for the authenticated teacher. */
function list(signal?: AbortSignal): Promise<EvaluationProfileDTO[]> {
  return apiClient
    .get<EvaluationProfileDTO[]>(BASE, { signal })
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

/** Get a single evaluation profile by ID. */
function detail(id: string, signal?: AbortSignal): Promise<EvaluationProfileDTO> {
  return apiClient
    .get<EvaluationProfileDTO>(`${BASE}/${id}`, { signal })
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

/** List available evaluation metrics. */
function getMetrics(signal?: AbortSignal): Promise<EvaluationMetricDTO[]> {
  return apiClient
    .get<EvaluationMetricDTO[]>(`${BASE}/metrics`, { signal })
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

/** Create a new evaluation profile. */
function create(
  body: CreateProfileRequest,
  signal?: AbortSignal,
): Promise<EvaluationProfileDTO> {
  return apiClient
    .post<EvaluationProfileDTO>(BASE, body, { signal })
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

/** Update an existing evaluation profile. */
function update(
  id: string,
  body: CreateProfileRequest,
  signal?: AbortSignal,
): Promise<EvaluationProfileDTO> {
  return apiClient
    .put<EvaluationProfileDTO>(`${BASE}/${id}`, body, { signal })
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

/** Delete an evaluation profile. */
function remove(id: string, signal?: AbortSignal): Promise<void> {
  return apiClient
    .delete(`${BASE}/${id}`, { signal })
    .then(() => undefined)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

/** Duplicate an evaluation profile (server-side copy). */
function duplicate(
  id: string,
  signal?: AbortSignal,
): Promise<EvaluationProfileDTO> {
  return apiClient
    .post<EvaluationProfileDTO>(`${BASE}/${id}/duplicate`, undefined, { signal })
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

export const evaluationProfilesService = {
  list,
  detail,
  getMetrics,
  create,
  update,
  remove,
  duplicate,
};
