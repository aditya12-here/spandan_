export interface StudentAnalyticsDetailDTO {
  accuracy: number;
  participation: number;
  averageResponseTimeMs: number;
  streak: number;
  bestStreak: number | null;
  correctCount: number;
  incorrectCount: number;
  notAnsweredCount: number;
  quickCorrectPercent: number | null;
  lateCorrectPercent: number | null;
  quickIncorrectPercent: number | null;
  lateIncorrectPercent: number | null;
  streakHistory: StreakHistoryEntry[] | null;
  classAverageAccuracy: number | null;
  classAverageParticipation: number | null;
  classAverageResponseTimeMs: number | null;
  percentileRank: number | null;
  trend: 'up' | 'down' | 'stable' | null;
}

export interface StreakHistoryEntry {
  sessionId: string;
  date: string;
  streak: number;
}

export interface StudentTrendPoint {
  date: string;
  accuracy: number;
  participation: number;
  averageResponseTimeMs: number;
}

export interface TimeRangePreset {
  label: string;
  value: string;
  days: number;
}

export type PeriodOption = '7d' | '30d' | '90d' | 'all';

export interface QuickLateBreakdown {
  quickCorrect: number;
  lateCorrect: number;
  quickIncorrect: number;
  lateIncorrect: number;
}

export interface ClassComparisonData {
  studentAccuracy: number;
  classAccuracy: number;
  diffAccuracy: number;
  studentParticipation: number;
  classParticipation: number;
  diffParticipation: number;
  studentResponseTime: number;
  classResponseTime: number;
  diffResponseTime: number;
  percentileRank: number | null;
}
