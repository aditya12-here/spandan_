import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type {
  ResourceDTO,
  CreateResourceRequest,
  UpdateResourceRequest,
  ResourceCategoryDTO,
  CreateResourceCategoryRequest,
  UpdateResourceCategoryRequest,
  ResourceVersionDTO,
  ResourcePublishStatusDTO,
} from '../types';

const BASE = '/v1/learning-support';

async function getResources(sessionId: string): Promise<ResourceDTO[]> {
  return apiClient
    .get<ResourceDTO[]>(`${BASE}/sessions/${sessionId}/resources`)
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function getResource(resourceId: string): Promise<ResourceDTO> {
  return apiClient
    .get<ResourceDTO>(`${BASE}/resources/${resourceId}`)
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function createResource(
  sessionId: string,
  body: CreateResourceRequest,
): Promise<ResourceDTO> {
  return apiClient
    .post<ResourceDTO>(`${BASE}/sessions/${sessionId}/resources`, body)
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function updateResource(
  resourceId: string,
  body: UpdateResourceRequest,
): Promise<ResourceDTO> {
  return apiClient
    .put<ResourceDTO>(`${BASE}/resources/${resourceId}`, body)
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function deleteResource(resourceId: string): Promise<void> {
  return apiClient
    .delete(`${BASE}/resources/${resourceId}`)
    .then(() => undefined)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function publishResource(resourceId: string): Promise<void> {
  return apiClient
    .post(`${BASE}/resources/${resourceId}/publish`)
    .then(() => undefined)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function unpublishResource(resourceId: string): Promise<void> {
  return apiClient
    .post(`${BASE}/resources/${resourceId}/unpublish`)
    .then(() => undefined)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function publishAllResources(sessionId: string): Promise<void> {
  return apiClient
    .post(`${BASE}/sessions/${sessionId}/resources/publish-all`)
    .then(() => undefined)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function unpublishAllResources(sessionId: string): Promise<void> {
  return apiClient
    .post(`${BASE}/sessions/${sessionId}/resources/unpublish-all`)
    .then(() => undefined)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function getPublishStatus(
  sessionId: string,
): Promise<ResourcePublishStatusDTO> {
  return apiClient
    .get<ResourcePublishStatusDTO>(
      `${BASE}/sessions/${sessionId}/resources/publish-status`,
    )
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function getCategories(): Promise<ResourceCategoryDTO[]> {
  return apiClient
    .get<ResourceCategoryDTO[]>(`${BASE}/resource-categories`)
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function createCategory(
  body: CreateResourceCategoryRequest,
): Promise<ResourceCategoryDTO> {
  return apiClient
    .post<ResourceCategoryDTO>(`${BASE}/resource-categories`, body)
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function updateCategory(
  categoryId: string,
  body: UpdateResourceCategoryRequest,
): Promise<ResourceCategoryDTO> {
  return apiClient
    .put<ResourceCategoryDTO>(
      `${BASE}/resource-categories/${categoryId}`,
      body,
    )
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function deleteCategory(categoryId: string): Promise<void> {
  return apiClient
    .delete(`${BASE}/resource-categories/${categoryId}`)
    .then(() => undefined)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function getResourceHistory(
  resourceId: string,
): Promise<ResourceVersionDTO[]> {
  return apiClient
    .get<ResourceVersionDTO[]>(`${BASE}/resources/${resourceId}/history`)
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function getSessionHistory(
  sessionId: string,
): Promise<ResourceVersionDTO[]> {
  return apiClient
    .get<ResourceVersionDTO[]>(
      `${BASE}/sessions/${sessionId}/resources/history`,
    )
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

export const resourcesService = {
  getResources,
  getResource,
  createResource,
  updateResource,
  deleteResource,
  publishResource,
  unpublishResource,
  publishAllResources,
  unpublishAllResources,
  getPublishStatus,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getResourceHistory,
  getSessionHistory,
};
