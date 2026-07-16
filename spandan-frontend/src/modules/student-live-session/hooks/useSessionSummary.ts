import { useQuery } from '@tanstack/react-query';

interface SessionSummaryResponse {
  sessionId: string;
  totalInteractions: number;
  totalAnswered: number;
  totalTimedOut: number;
  totalCorrect: number;
  totalIncorrect: number;
}

async function fetchSessionSummary(sessionId: string): Promise<SessionSummaryResponse> {
  const response = await fetch(`/api/v1/interactions/session/${sessionId}/summary`);
  if (!response.ok) {
    throw new Error(`Failed to fetch session summary: ${response.status}`);
  }
  return response.json();
}

export function useSessionSummary(sessionId: string | null) {
  return useQuery({
    queryKey: ['live-session', 'summary', sessionId],
    queryFn: () => fetchSessionSummary(sessionId!),
    enabled: !!sessionId,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
}
