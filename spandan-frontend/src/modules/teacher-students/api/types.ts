import type { Iso8601Date } from '@/core/api/types';

export interface StudentDetailDTO {
  studentId: string;
  fullName: string;
  email: string;
  avatarUrl?: string;
  joinedAt: Iso8601Date;
  totalSessions: number;
  averageAccuracy: number;
  averageParticipation: number;
  lastActiveAt?: Iso8601Date;
}

export interface StudentSummaryDTO {
  accuracy: number;
  participation: number;
  sessionsCompleted: number;
  questionsAnswered: number;
  correctAnswers: number;
  trend: 'improving' | 'stable' | 'declining';
}

export interface CohortEntryDTO {
  action: 'joined' | 'removed';
  date: Iso8601Date;
  reason?: string;
}
