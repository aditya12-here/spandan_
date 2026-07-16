import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { analyticsService } from './analyticsService';

export function useClassroomAnalytics(classroomId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.analytics.classroom(classroomId ?? ''),
    queryFn: ({ signal }) => analyticsService.classroom(classroomId as string, signal),
    enabled: !!classroomId,
    staleTime: 30_000,
  });
}

export function useStudentCategories(classroomId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.analytics.classroomStudents(classroomId ?? ''),
    queryFn: ({ signal }) => analyticsService.students(classroomId as string, signal),
    enabled: !!classroomId,
    staleTime: 30_000,
  });
}

export function useDistribution(classroomId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.analytics.classroomDistribution(classroomId ?? ''),
    queryFn: ({ signal }) => analyticsService.distribution(classroomId as string, signal),
    enabled: !!classroomId,
    staleTime: 60_000,
  });
}

export function useTrends(classroomId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.analytics.classroomTrends(classroomId ?? ''),
    queryFn: ({ signal }) => analyticsService.trends(classroomId as string, signal),
    enabled: !!classroomId,
    staleTime: 60_000,
  });
}

export function useCohortHistory(classroomId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.analytics.classroomCohortHistory(classroomId ?? ''),
    queryFn: ({ signal }) => analyticsService.cohortHistory(classroomId as string, signal),
    enabled: !!classroomId,
    staleTime: 300_000,
  });
}
