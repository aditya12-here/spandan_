import type { Iso8601Date } from '@/core/api/types';

export interface ClassroomAnalyticsDTO {
  totalStudents: number;
  totalSessions: number;
  averageAccuracy: number;
  averageParticipation: number;
  activeStudents: number;
  sessionAnalytics: SessionAnalyticsDTO[];
}

export interface SessionAnalyticsDTO {
  sessionId: string;
  title: string;
  date: Iso8601Date;
  averageAccuracy: number;
  participationRate: number;
  questionCount: number;
}

export interface StudentCategoryDTO {
  studentId: string;
  fullName: string;
  accuracy: number;
  participation: number;
  accuracyCategory: 'high' | 'medium' | 'low';
  participationCategory: 'high' | 'medium' | 'low';
}

export interface DistributionBinDTO {
  range: string;
  count: number;
  percentage: number;
}

export interface DistributionDTO {
  accuracy: DistributionBinDTO[];
  participation: DistributionBinDTO[];
}

export interface TrendDTO {
  date: Iso8601Date;
  averageAccuracy: number;
  participationRate: number;
  sessionCount: number;
}

export interface CohortHistoryDTO {
  joined: number;
  removed: number;
  period: string;
}
