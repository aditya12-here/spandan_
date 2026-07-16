import { useState, useEffect, useCallback, useRef } from 'react';
import { subscribe } from '@/core/websocket/subscriptionManager';
import { on } from '@/core/websocket/eventDispatcher';
import { useStudentSession } from '@/modules/student/hooks/useStudentSession';
import { useRealtimeConnection } from '@/core/websocket/hooks/useRealtimeConnection';

export type LiveSessionPhase =
  | 'pregame'
  | 'question_active'
  | 'idle'
  | 'answered'
  | 'feedback'
  | 'leaderboard'
  | 'summary';

export interface QuestionData {
  questionId: string;
  quizId: string;
  sessionId: string;
  questionText: string;
  options: Array<{ id: string; text: string }>;
  timeLimitSeconds: number;
  displayedAt: string;
}

export interface AnswerResultData {
  questionId: string;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  pointsAwarded: number;
  totalScore: number;
  correctStreak: number;
  responseTimeMs: number;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  studentName: string;
  score: number;
  correctCount: number;
  totalAnswered: number;
  avatarUrl?: string;
}

export interface LiveSessionState {
  phase: LiveSessionPhase;
  currentQuestion: QuestionData | null;
  lastAnswerResult: AnswerResultData | null;
  leaderboard: LeaderboardEntry[];
  totalParticipants: number;
}

const initialState: LiveSessionState = {
  phase: 'pregame',
  currentQuestion: null,
  lastAnswerResult: null,
  leaderboard: [],
  totalParticipants: 0,
};

export function useLiveSession() {
  const { userId, activeSessionId: sessionId, fullName, email } = useStudentSession();
  const { connection: connectionStatus } = useRealtimeConnection();
  const [state, setState] = useState<LiveSessionState>(initialState);
  const activityRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isConnected = connectionStatus === 'connected';

  const sendActivityAck = useCallback(() => {
    import('@/core/websocket/connectionManager').then(({ getStompClient }) => {
      const client = getStompClient();
      if (client?.connected) {
        client.publish({
          destination: '/app/activity-ack',
          body: JSON.stringify({ active: true }),
        });
      }
    });
  }, []);

  useEffect(() => {
    if (!isConnected || !sessionId || !userId) return;

    const unsubLifecycle = subscribe(`/topic/session/${sessionId}/lifecycle`);
    const unsubQuestion = subscribe(`/topic/session/${sessionId}/question`);
    const unsubAnswer = subscribe(`/topic/session/${sessionId}/answer-result`);
    const unsubLeaderboard = subscribe(`/topic/session/${sessionId}/leaderboard`);

    const offLifecycle = on('quiz.lifecycle', (payload) => {
      if (payload.eventType === 'POLL_STARTED' || payload.eventType === 'QUESTION_STARTED') {
        setState((prev) => ({ ...prev, phase: 'idle' }));
      } else if (payload.eventType === 'QUESTION_ENDED') {
        setState((prev) => ({ ...prev, phase: 'feedback', currentQuestion: null }));
      } else if (payload.eventType === 'POLL_ENDED' || payload.eventType === 'QUIZ_COMPLETED') {
        setState((prev) => ({
          ...prev,
          phase: payload.eventType === 'QUIZ_COMPLETED' ? 'summary' : 'idle',
          currentQuestion: null,
          lastAnswerResult: null,
        }));
      }
    });

    const offQuestion = on('question.delivered', (payload) => {
      const data: QuestionData = {
        questionId: payload.questionId,
        quizId: payload.quizId,
        sessionId: payload.sessionId,
        questionText: payload.questionText,
        options: payload.options,
        timeLimitSeconds: payload.timeLimitSeconds,
        displayedAt: payload.displayedAt,
      };
      setState((prev) => ({
        ...prev,
        phase: 'question_active',
        currentQuestion: data,
        lastAnswerResult: null,
      }));
    });

    const offAnswer = on('answer.result', (payload) => {
      setState((prev) => ({
        ...prev,
        phase: 'answered',
        lastAnswerResult: payload,
      }));
    });

    const offLeaderboard = on('leaderboard.update', (payload) => {
      setState((prev) => ({
        ...prev,
        phase: 'leaderboard',
        leaderboard: payload.leaderboard ?? [],
        totalParticipants: payload.totalParticipants ?? 0,
      }));
    });

    activityRef.current = setInterval(sendActivityAck, 30000);

    return () => {
      unsubLifecycle();
      unsubQuestion();
      unsubAnswer();
      unsubLeaderboard();
      offLifecycle();
      offQuestion();
      offAnswer();
      offLeaderboard();
      if (activityRef.current) clearInterval(activityRef.current);
    };
  }, [isConnected, sessionId, userId, sendActivityAck]);

  return {
    ...state,
    sessionId,
    userId,
    fullName,
    email,
    isConnected,
    isPregame: state.phase === 'pregame',
    isQuestionActive: state.phase === 'question_active',
    hasAnswered: state.phase === 'answered',
    isSummary: state.phase === 'summary',
    showLeaderboard: state.phase === 'leaderboard',
  };
}
