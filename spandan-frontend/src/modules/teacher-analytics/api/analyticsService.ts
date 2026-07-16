import { apiClient } from '@/core/api/client';
import type { ClassroomAnalyticsDTO, CohortHistoryDTO, DistributionDTO, StudentCategoryDTO, TrendDTO } from './types';

export const analyticsService = {
  classroom: (classroomId: string, signal?: AbortSignal) =>
    apiClient.get<ClassroomAnalyticsDTO>(`/v1/analytics/classroom/${classroomId}`, { signal }),

  students: (classroomId: string, signal?: AbortSignal) =>
    apiClient.get<StudentCategoryDTO[]>(`/v1/analytics/classroom/${classroomId}/students`, { signal }),

  distribution: (classroomId: string, signal?: AbortSignal) =>
    apiClient.get<DistributionDTO>(`/v1/analytics/classroom/${classroomId}/distribution`, { signal }),

  trends: (classroomId: string, signal?: AbortSignal) =>
    apiClient.get<TrendDTO[]>(`/v1/analytics/classroom/${classroomId}/trends`, { signal }),

  cohortHistory: (classroomId: string, signal?: AbortSignal) =>
    apiClient.get<CohortHistoryDTO>(`/v1/analytics/classroom/${classroomId}/cohort-history`, { signal }),
};
