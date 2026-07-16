import { useStompTopic } from '@/core/websocket/hooks/useStompTopic';
import { topicDest } from '@/core/websocket/eventRegistry';
import { useLeaderboardSnapshot } from '../api/queries';
import type { EventPayload } from '@/core/websocket/eventRegistry';

export function useLiveMonitoringLeaderboard(sessionId: string | null, quizId: string | null) {
  const topic = sessionId && quizId ? topicDest('quiz', quizId, 'leaderboard') : '';

  const { lastMessage, receivedAt, connection } = useStompTopic(
    topic as unknown as 'leaderboard.update',
  );

  const snapshot = useLeaderboardSnapshot(sessionId ?? undefined);

  const wsLeaderboard = lastMessage as EventPayload<'leaderboard.update'> | null;

  return {
    leaderboard: wsLeaderboard?.leaderboard ?? snapshot.data?.entries ?? [],
    totalParticipants: wsLeaderboard?.totalParticipants ?? snapshot.data?.totalParticipants ?? 0,
    receivedAt,
    connection,
    isLoading: snapshot.isLoading,
  };
}
