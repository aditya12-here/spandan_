import { useStompTopic } from '@/core/websocket/hooks/useStompTopic';
import { topicDest } from '@/core/websocket/eventRegistry';

export function useLiveMonitoringStats(sessionId: string | null, quizId: string | null) {
  const topic = sessionId && quizId ? topicDest('quiz', quizId, 'teacher') : '';

  const { lastMessage, receivedAt, connection } = useStompTopic(
    topic as unknown as 'teacher.stats',
  );

  return {
    stats: lastMessage as {
      sessionId: string;
      quizId: string;
      questionId: string | null;
      totalStudents: number;
      answeredCount: number;
      pendingCount: number;
      responseDistribution: Array<{ optionId: string; count: number; percentage: number }>;
      participationRate: number;
    } | null,
    receivedAt,
    connection,
  };
}
