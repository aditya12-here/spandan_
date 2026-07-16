import { apiClient } from '@/core/api/client';
import { normalizeApiError } from '@/core/api/errors';
import type { Iso8601Date } from '@/core/api/types';

export interface LiveSessionStateDTO {
  id: string;
  title: string;
  status: 'live' | 'paused' | 'ended';
  startedAt: Iso8601Date;
  currentQuestionId: string | null;
  totalQuestions: number;
  currentQuestionIndex: number;
}

export interface AttendanceSnapshotDTO {
  sessionId: string;
  connectedCount: number;
  disconnectedCount: number;
}

export interface LeaderboardSnapshotDTO {
  entries: Array<{
    rank: number;
    userId: string;
    studentName: string;
    score: number;
    correctCount: number;
    totalAnswered: number;
    avatarUrl?: string;
  }>;
  totalParticipants: number;
}

export interface LiveMonitoringService {
  getSessionState(sessionId: string, signal?: AbortSignal): Promise<LiveSessionStateDTO>;
  getAttendance(sessionId: string, signal?: AbortSignal): Promise<AttendanceSnapshotDTO>;
  getLeaderboard(sessionId: string, signal?: AbortSignal): Promise<LeaderboardSnapshotDTO>;
  showQuestion(sessionId: string, questionId: string, signal?: AbortSignal): Promise<void>;
  closeQuestion(sessionId: string, questionId: string, signal?: AbortSignal): Promise<void>;
  advanceQuestion(sessionId: string, signal?: AbortSignal): Promise<void>;
}

export const liveMonitoringService: LiveMonitoringService = {
  getSessionState(sessionId, signal) {
    return apiClient
      .get<LiveSessionStateDTO>(`/v1/sessions/${sessionId}/current`, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  getAttendance(sessionId, signal) {
    return apiClient
      .get<AttendanceSnapshotDTO>(`/v1/sessions/${sessionId}/attendance`, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  getLeaderboard(sessionId, signal) {
    return apiClient
      .get<LeaderboardSnapshotDTO>(`/v1/sessions/${sessionId}/leaderboard`, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  showQuestion(sessionId, questionId, signal) {
    return apiClient
      .post(`/v1/sessions/${sessionId}/questions/${questionId}/show`, undefined, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  closeQuestion(sessionId, questionId, signal) {
    return apiClient
      .post(`/v1/sessions/${sessionId}/questions/${questionId}/close`, undefined, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
  advanceQuestion(sessionId, signal) {
    return apiClient
      .post(`/v1/sessions/${sessionId}/advance`, undefined, { signal })
      .then((r) => r.data)
      .catch((err) => Promise.reject(normalizeApiError(err)));
  },
};
