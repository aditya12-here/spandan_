import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/state/queryKeys';

interface CurrentPollResponse {
  quizId: string;
  currentQuestionNumber: number;
  questionId: string | null;
  questionStatus: string;
  remainingSeconds: number;
  quizStatus: string;
}

async function fetchCurrentPoll(quizId: string): Promise<CurrentPollResponse> {
  const response = await fetch(`/api/v1/polling/quizzes/${quizId}/current`);
  if (!response.ok) {
    throw new Error(`Failed to fetch current poll: ${response.status}`);
  }
  return response.json();
}

export function useCurrentPoll(quizId: string | null) {
  return useQuery({
    queryKey: [...queryKeys.polling.sessions.currentQuestion(quizId ?? '_')],
    queryFn: () => fetchCurrentPoll(quizId!),
    enabled: !!quizId,
    staleTime: 0,
    gcTime: 30 * 60 * 1000,
    retry: 2,
  });
}
