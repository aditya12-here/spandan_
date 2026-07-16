import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { questionEditorService } from './questionEditorService';
import type { SavePayload, PublishPayload } from '../types';

export function useSaveQuestionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: SavePayload) => questionEditorService.save(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.questions.all });
    },
  });
}

export function usePublishQuestionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: PublishPayload) => questionEditorService.publish(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.questions.all });
    },
  });
}
