import { Users, BarChart3, Target, Activity } from 'lucide-react';
import { MetricCard } from '@/core/design-system/data-display/cards/MetricCard';
import type { ClassroomAnalyticsDTO } from '../api/types';

interface SessionAnalyticsSummaryProps {
  data: ClassroomAnalyticsDTO | undefined;
  isLoading: boolean;
  isError: boolean;
}

export function SessionAnalyticsSummary({ data, isLoading, isError }: SessionAnalyticsSummaryProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-lg bg-surface-tertiary animate-pulse" />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return null;
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <MetricCard
        icon={<Users className="h-5 w-5" aria-hidden="true" />}
        value={data.totalStudents}
        label="Total Students"
      />
      <MetricCard
        icon={<BarChart3 className="h-5 w-5" aria-hidden="true" />}
        value={data.totalSessions}
        label="Total Sessions"
      />
      <MetricCard
        icon={<Target className="h-5 w-5" aria-hidden="true" />}
        value={`${Math.round(data.averageAccuracy)}%`}
        label="Avg Accuracy"
      />
      <MetricCard
        icon={<Activity className="h-5 w-5" aria-hidden="true" />}
        value={`${Math.round(data.averageParticipation)}%`}
        label="Avg Participation"
      />
    </div>
  );
}
