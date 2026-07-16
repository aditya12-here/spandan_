/**
 * Event Registry — typed event maps per area.
 *
 * Decision D-8. Each feature area declares its events; the global `EventMap`
 * is the union. `EventEnvelope` is derived.
 */

import type { EventEnvelope } from './types';

/* -------------------------------------------------------------------------- */
/*  Notifications                                                            */
/* -------------------------------------------------------------------------- */
export interface NotificationEvents {
  'notifications.new': {
    id: string;
    kind: 'info' | 'warning' | 'alert' | 'success';
    title: string;
    body: string;
    link?: string;
  };
  'notifications.unread-count': { count: number };
}

/* -------------------------------------------------------------------------- */
/*  Polling / Live Session                                                  */
/* -------------------------------------------------------------------------- */
export interface PollEvents {
  'poll.started': { sessionId: string; at: string };
  'poll.ended': { sessionId: string; at: string };
  'poll.current': { sessionId: string; questionId: string };
  'poll.answer-count': { sessionId: string; questionId: string; count: number };
}

/* -------------------------------------------------------------------------- */
/*  Live Session (Module 24)                                                 */
/* -------------------------------------------------------------------------- */
export interface LiveSessionEvents {
  'quiz.lifecycle': {
    eventType: 'POLL_STARTED' | 'POLL_ENDED' | 'QUESTION_STARTED' | 'QUESTION_ENDED' | 'QUIZ_COMPLETED';
    quizId: string;
    sessionId: string;
    questionId: string | null;
    timestamp: string;
  };
  'question.delivered': {
    questionId: string;
    quizId: string;
    sessionId: string;
    questionText: string;
    options: Array<{ id: string; text: string }>;
    timeLimitSeconds: number;
    displayedAt: string;
  };
  'answer.result': {
    questionId: string;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    pointsAwarded: number;
    totalScore: number;
    correctStreak: number;
    responseTimeMs: number;
  };
  'leaderboard.update': {
    quizId: string;
    leaderboard: Array<{
      rank: number;
      userId: string;
      studentName: string;
      score: number;
      correctCount: number;
      totalAnswered: number;
      avatarUrl?: string;
    }>;
    totalParticipants: number;
  };
}

/* -------------------------------------------------------------------------- */
/*  Live Monitoring (Module 37)                                              */
/* -------------------------------------------------------------------------- */
export interface LiveMonitoringEvents {
  'teacher.stats': {
    sessionId: string;
    quizId: string;
    questionId: string | null;
    totalStudents: number;
    answeredCount: number;
    pendingCount: number;
    responseDistribution: Array<{ optionId: string; count: number; percentage: number }>;
    participationRate: number;
  };
  'teacher.attendance': {
    sessionId: string;
    connectedCount: number;
    disconnectedCount: number;
    recentJoins: Array<{ userId: string; studentName: string; at: string }>;
    recentLeaves: Array<{ userId: string; studentName: string; at: string }>;
  };
}

/* -------------------------------------------------------------------------- */
/*  Aggregate — feature modules extend this when they ship.                 */
/* -------------------------------------------------------------------------- */
export interface EventMap extends NotificationEvents, PollEvents, LiveSessionEvents, LiveMonitoringEvents {
  // Future areas add their map and `extends` this.
}

export type EventType = keyof EventMap;
export type EventPayload<T extends EventType> = EventMap[T];

export type AppEventEnvelope<T extends EventType = EventType> = EventEnvelope<
  T,
  EventPayload<T>
>;

/**
 * Per-user destination pattern. Backend convention.
 *
 *   /user/{userId}/queue/{area}
 */
export function userQueue(userId: string, area: string): string {
  return `/user/${userId}/queue/${area}`;
}

/**
 * Per-topic destination pattern. Backend convention.
 *
 *   /topic/{area}/{entityId}/{event?}
 */
export function topicDest(area: string, entityId: string, event?: string): string {
  const tail = event ? `/${event}` : '';
  return `/topic/${area}/${entityId}${tail}`;
}