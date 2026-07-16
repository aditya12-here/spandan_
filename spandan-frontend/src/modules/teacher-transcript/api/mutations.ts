import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { transcriptService } from './transcriptService';
import type { GenerateQuestionsRequest } from './types';

export function useGenerateQuestionsFromTranscriptMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: GenerateQuestionsRequest) =>
      transcriptService.generateQuestions(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.questionGeneration.all });
    },
  });
}

export function useGenerateResourcesFromTranscriptMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { sessionId: string; transcriptId: string }) =>
      transcriptService.generateResources(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.transcript.all });
    },
  });
}
