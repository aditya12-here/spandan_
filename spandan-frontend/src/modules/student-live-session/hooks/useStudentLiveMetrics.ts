import { useQuery } from '@tanstack/react-query';

interface StudentPerformanceResponse {
  studentId: string;
  totalAnswered: number;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  accuracyPct: number;
  totalScore: number;
  averageResponseTimeSeconds: number;
}

async function fetchStudentMetrics(sessionId: string, studentId: string): Promise<StudentPerformanceResponse> {
  const response = await fetch(`/api/v1/analytics/session/${sessionId}/students/me`, {
    headers: { 'X-Student-Id': studentId },
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch student live metrics: ${response.status}`);
  }
  return response.json();
}

export function useStudentLiveMetrics(sessionId: string | null, studentId: string | null) {
  return useQuery({
    queryKey: ['live-session', 'metrics', sessionId, studentId],
    queryFn: () => fetchStudentMetrics(sessionId!, studentId!),
    enabled: !!sessionId && !!studentId,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}
