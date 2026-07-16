import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { publishService } from './publishService';
import type { PublishQuestionsRequest } from '../types';

export function usePublishQuestionsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      sessionId,
      ...body
    }: { sessionId: string } & PublishQuestionsRequest) =>
      publishService.publish(sessionId, body),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: queryKeys.library.all });
      qc.invalidateQueries({ queryKey: queryKeys.publish.toSession(variables.sessionId) });
    },
  });
}
