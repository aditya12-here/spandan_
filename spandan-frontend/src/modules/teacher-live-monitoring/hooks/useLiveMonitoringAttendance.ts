import { useStompTopic } from '@/core/websocket/hooks/useStompTopic';
import { topicDest } from '@/core/websocket/eventRegistry';
import type { EventPayload } from '@/core/websocket/eventRegistry';

export function useLiveMonitoringAttendance(sessionId: string | null, quizId: string | null) {
  const topic = sessionId && quizId ? topicDest('quiz', quizId, 'teacher') : '';

  const { lastMessage, receivedAt, connection } = useStompTopic(
    topic as unknown as 'teacher.attendance',
  );

  return {
    attendance: lastMessage as EventPayload<'teacher.attendance'> | null,
    receivedAt,
    connection,
  };
}
