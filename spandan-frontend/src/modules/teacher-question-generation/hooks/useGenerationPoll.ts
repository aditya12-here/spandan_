import { useQuestionGenerationStatus } from '../api/queries';
import type { GenerationStatus } from '../api/types';

export function useGenerationPoll(setId: string | undefined) {
  const query = useQuestionGenerationStatus(setId);

  const status: GenerationStatus | undefined = query.data?.generationStatus;
  const isPolling =
    !!setId &&
    (status === 'PENDING' || status === 'GENERATING');
  const isComplete = status === 'GENERATED';
  const isFailed = status === 'FAILED';

  return {
    ...query,
    status,
    isPolling,
    isComplete,
    isFailed,
  };
}
