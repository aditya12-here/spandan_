import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type {
  TeacherNoteDTO,
  DiscussionDTO,
  ResourceDTO,
  RepeatSessionDTO,
  CreateNoteRequest,
  UpdateNoteRequest,
  CreateDiscussionRequest,
  UpdateDiscussionRequest,
  CreateResourceRequest,
  CreateRepeatSessionRequest,
  UpdateRepeatSessionRequest,
  PublishRequest,
  AcknowledgementSummaryDTO,
  InterventionEffectivenessDTO,
} from './types';

const BASE = '/v1/learning-support';

async function getNotes(sessionId: string): Promise<TeacherNoteDTO[]> {
  return apiClient
    .get<TeacherNoteDTO[]>(`${BASE}/sessions/${sessionId}/notes`)
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function createNote(
  sessionId: string,
  body: CreateNoteRequest,
): Promise<TeacherNoteDTO> {
  return apiClient
    .post<TeacherNoteDTO>(`${BASE}/sessions/${sessionId}/notes`, body)
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function updateNote(
  noteId: string,
  body: UpdateNoteRequest,
): Promise<TeacherNoteDTO> {
  return apiClient
    .put<TeacherNoteDTO>(`${BASE}/notes/${noteId}`, body)
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function deleteNote(noteId: string): Promise<void> {
  return apiClient
    .delete(`${BASE}/notes/${noteId}`)
    .then(() => undefined)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function getDiscussions(sessionId: string): Promise<DiscussionDTO[]> {
  return apiClient
    .get<DiscussionDTO[]>(`${BASE}/sessions/${sessionId}/discussions`)
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function createDiscussion(
  sessionId: string,
  body: CreateDiscussionRequest,
): Promise<DiscussionDTO> {
  return apiClient
    .post<DiscussionDTO>(`${BASE}/sessions/${sessionId}/discussions`, body)
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function updateDiscussion(
  discussionId: string,
  body: UpdateDiscussionRequest,
): Promise<DiscussionDTO> {
  return apiClient
    .put<DiscussionDTO>(`${BASE}/discussions/${discussionId}`, body)
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function deleteDiscussion(discussionId: string): Promise<void> {
  return apiClient
    .delete(`${BASE}/discussions/${discussionId}`)
    .then(() => undefined)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function getResources(sessionId: string): Promise<ResourceDTO[]> {
  return apiClient
    .get<ResourceDTO[]>(`${BASE}/sessions/${sessionId}/resources`)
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

async function deleteResource(resourceId: string): Promise<void> {
  return apiClient
    .delete(`${BASE}/resources/${resourceId}`)
    .then(() => undefined)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function getRepeatSession(
  sessionId: string,
): Promise<RepeatSessionDTO | null> {
  return apiClient
    .get<RepeatSessionDTO | null>(`${BASE}/sessions/${sessionId}/repeat`)
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function createRepeatSession(
  sessionId: string,
  body: CreateRepeatSessionRequest,
): Promise<RepeatSessionDTO> {
  return apiClient
    .post<RepeatSessionDTO>(`${BASE}/sessions/${sessionId}/repeat`, body)
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function updateRepeatSession(
  sessionId: string,
  body: UpdateRepeatSessionRequest,
): Promise<RepeatSessionDTO> {
  return apiClient
    .put<RepeatSessionDTO>(`${BASE}/sessions/${sessionId}/repeat`, body)
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function cancelRepeatSession(sessionId: string): Promise<void> {
  return apiClient
    .delete(`${BASE}/sessions/${sessionId}/repeat`)
    .then(() => undefined)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function publish(
  sessionId: string,
  body: PublishRequest,
): Promise<void> {
  return apiClient
    .post(`${BASE}/sessions/${sessionId}/publish`, body)
    .then(() => undefined)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function getAcknowledgements(
  sessionId: string,
): Promise<AcknowledgementSummaryDTO> {
  return apiClient
    .get<AcknowledgementSummaryDTO>(
      `${BASE}/sessions/${sessionId}/acknowledgements`,
    )
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

async function getEffectiveness(
  sessionId: string,
): Promise<InterventionEffectivenessDTO> {
  return apiClient
    .get<InterventionEffectivenessDTO>(
      `${BASE}/sessions/${sessionId}/effectiveness`,
    )
    .then((r) => r.data)
    .catch((err) => Promise.reject(normalizeApiError(err)));
}

export const interventionsService = {
  getNotes,
  createNote,
  updateNote,
  deleteNote,
  getDiscussions,
  createDiscussion,
  updateDiscussion,
  deleteDiscussion,
  getResources,
  createResource,
  deleteResource,
  getRepeatSession,
  createRepeatSession,
  updateRepeatSession,
  cancelRepeatSession,
  publish,
  getAcknowledgements,
  getEffectiveness,
};
