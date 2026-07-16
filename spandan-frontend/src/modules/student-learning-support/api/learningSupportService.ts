import { apiClient } from '@/core/api/client';
import type { TeacherNoteDTO, DiscussionDTO, ResourceDTO, RepeatSessionDTO } from '../types';

const BASE = '/v1/learning-support';

async function getNotes(sessionId: string): Promise<TeacherNoteDTO[]> {
  const { data } = await apiClient.get<TeacherNoteDTO[]>(`${BASE}/sessions/${sessionId}/notes`);
  return data;
}

async function getDiscussions(sessionId: string): Promise<DiscussionDTO[]> {
  const { data } = await apiClient.get<DiscussionDTO[]>(`${BASE}/sessions/${sessionId}/discussions`);
  return data;
}

async function getResources(sessionId: string): Promise<ResourceDTO[]> {
  const { data } = await apiClient.get<ResourceDTO[]>(`${BASE}/sessions/${sessionId}/resources`);
  return data;
}

async function getRepeatSession(sessionId: string): Promise<RepeatSessionDTO | null> {
  const { data } = await apiClient.get<RepeatSessionDTO | null>(`${BASE}/sessions/${sessionId}/repeat`);
  return data;
}

export const learningSupportService = {
  getNotes,
  getDiscussions,
  getResources,
  getRepeatSession,
};
