import { apiClient } from '@/core/api/client';
import type { StudentCategoryDTO } from '@/modules/teacher-analytics/api/types';
import type { CohortEntryDTO, StudentDetailDTO, StudentSummaryDTO } from './types';

export const studentsService = {
  roster: (classroomId: string, signal?: AbortSignal) =>
    apiClient.get<StudentCategoryDTO[]>(`/v1/analytics/classroom/${classroomId}/students`, { signal }),

  detail: (studentId: string, signal?: AbortSignal) =>
    apiClient.get<StudentDetailDTO>(`/v1/students/${studentId}`, { signal }),

  summary: (studentId: string, signal?: AbortSignal) =>
    apiClient.get<StudentSummaryDTO>(`/v1/students/${studentId}/summary`, { signal }),

  cohortHistory: (studentId: string, signal?: AbortSignal) =>
    apiClient.get<CohortEntryDTO[]>(`/v1/students/${studentId}/cohort-history`, { signal }),
};
