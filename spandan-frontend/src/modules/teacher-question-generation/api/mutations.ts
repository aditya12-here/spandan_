import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { questionGenerationService } from './questionGenerationService';
import type { GenerateRequest } from './types';

export function useGenerateQuestionsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: GenerateRequest) =>
      questionGenerationService.generate(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.questionGeneration.all });
    },
  });
}

export function usePublishSetMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (setId: string) => questionGenerationService.publish(setId),
    onSuccess: (_data, setId) => {
      qc.invalidateQueries({ queryKey: queryKeys.questionGeneration.set(setId) });
      qc.invalidateQueries({ queryKey: queryKeys.questionGeneration.status(setId) });
    },
  });
}

export function useSaveSetMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (setId: string) => questionGenerationService.save(setId),
    onSuccess: (_data, setId) => {
      qc.invalidateQueries({ queryKey: queryKeys.questionGeneration.set(setId) });
      qc.invalidateQueries({ queryKey: queryKeys.questionGeneration.status(setId) });
    },
  });
}

export function useRegenerateSetMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (setId: string) => questionGenerationService.regenerate(setId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.questionGeneration.all });
    },
  });
}

export function useDeleteSetMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (setId: string) => questionGenerationService.delete(setId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.questionGeneration.all });
    },
  });
}
