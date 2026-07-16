import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { studentsService } from './studentsService';

export function useStudentRoster(classroomId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.students.classroom(classroomId ?? ''),
    queryFn: ({ signal }) => studentsService.roster(classroomId as string, signal),
    enabled: !!classroomId,
    staleTime: 30_000,
  });
}

export function useStudentDetail(studentId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.students.detail(studentId ?? ''),
    queryFn: ({ signal }) => studentsService.detail(studentId as string, signal),
    enabled: !!studentId,
    staleTime: 30_000,
  });
}

export function useStudentSummary(studentId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.students.summary(studentId ?? ''),
    queryFn: ({ signal }) => studentsService.summary(studentId as string, signal),
    enabled: !!studentId,
    staleTime: 30_000,
  });
}

export function useStudentCohortHistory(studentId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.students.cohortHistory(studentId ?? ''),
    queryFn: ({ signal }) => studentsService.cohortHistory(studentId as string, signal),
    enabled: !!studentId,
    staleTime: 300_000,
  });
}
