import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/state/queryKeys';
import { learningSupportService } from './learningSupportService';
import type { TeacherNoteDTO, DiscussionDTO, ResourceDTO, RepeatSessionDTO } from '../types';

function useLearningSupportNotes(sessionId: string) {
  return useQuery<TeacherNoteDTO[]>({
    queryKey: queryKeys.learningSupport.notes(sessionId),
    queryFn: () => learningSupportService.getNotes(sessionId),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    enabled: !!sessionId,
  });
}

function useLearningSupportDiscussions(sessionId: string) {
  return useQuery<DiscussionDTO[]>({
    queryKey: queryKeys.learningSupport.discussions(sessionId),
    queryFn: () => learningSupportService.getDiscussions(sessionId),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    enabled: !!sessionId,
  });
}

function useLearningSupportResources(sessionId: string) {
  return useQuery<ResourceDTO[]>({
    queryKey: queryKeys.learningSupport.resources(sessionId),
    queryFn: () => learningSupportService.getResources(sessionId),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    enabled: !!sessionId,
  });
}

function useLearningSupportRepeat(sessionId: string) {
  return useQuery<RepeatSessionDTO | null>({
    queryKey: queryKeys.learningSupport.repeat(sessionId),
    queryFn: () => learningSupportService.getRepeatSession(sessionId),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    enabled: !!sessionId,
  });
}

export {
  useLearningSupportNotes,
  useLearningSupportDiscussions,
  useLearningSupportResources,
  useLearningSupportRepeat,
};
