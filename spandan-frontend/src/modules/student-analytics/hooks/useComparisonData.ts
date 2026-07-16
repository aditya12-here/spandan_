import { useMemo } from 'react';
import type { StudentAnalyticsDetailDTO, ClassComparisonData } from '../types';

export function useComparisonData(
  data: StudentAnalyticsDetailDTO | undefined,
): ClassComparisonData | null {
  return useMemo(() => {
    if (!data) return null;
    if (data.classAverageAccuracy === null) return null;

    return {
      studentAccuracy: data.accuracy,
      classAccuracy: data.classAverageAccuracy,
      diffAccuracy: data.accuracy - data.classAverageAccuracy,
      studentParticipation: data.participation,
      classParticipation: data.classAverageParticipation ?? 0,
      diffParticipation: data.participation - (data.classAverageParticipation ?? 0),
      studentResponseTime: data.averageResponseTimeMs,
      classResponseTime: data.classAverageResponseTimeMs ?? 0,
      diffResponseTime: data.averageResponseTimeMs - (data.classAverageResponseTimeMs ?? 0),
      percentileRank: data.percentileRank,
    };
  }, [data]);
}
