import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { questionGenerationService } from './questionGenerationService';

export function useQuestionGenerationSet(setId: string | undefined) {
  return useQuery({
    queryKey: setId
      ? queryKeys.questionGeneration.set(setId)
      : ['question-generation', 'set', 'disabled'],
    queryFn: ({ signal }) => questionGenerationService.set(setId as string, signal),
    enabled: !!setId,
    staleTime: 0,
  });
}

export function useQuestionGenerationStatus(setId: string | undefined) {
  return useQuery({
    queryKey: setId
      ? queryKeys.questionGeneration.status(setId)
      : ['question-generation', 'status', 'disabled'],
    queryFn: ({ signal }) => questionGenerationService.status(setId as string, signal),
    enabled: !!setId,
    staleTime: 0,
    refetchInterval: (query) =>
      query.state.data?.generationStatus === 'GENERATED' ||
      query.state.data?.generationStatus === 'FAILED'
        ? false
        : 5_000,
  });
}
