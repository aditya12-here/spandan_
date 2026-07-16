import { MetricCard } from '@/core/design-system/data-display';
import { CardSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import type { StudentSummaryDTO } from '../api/types';

interface StudentSummaryCardsProps {
  data: StudentSummaryDTO | undefined;
  isLoading: boolean;
  isError: boolean;
}

export function StudentSummaryCards({ data, isLoading, isError }: StudentSummaryCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (isError) {
    return <ErrorBanner title="Failed to load student summary." />;
  }

  if (!data) {
    return <EmptyState title="Analytics summary not available." />;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <MetricCard
        label="Accuracy"
        value={data.accuracy}
        suffix="%"
        trend={data.trend === 'improving' ? 'up' : data.trend === 'declining' ? 'down' : 'flat'}
      />
      <MetricCard
        label="Participation"
        value={data.participation}
        suffix="%"
        trend={data.trend === 'improving' ? 'up' : data.trend === 'declining' ? 'down' : 'flat'}
      />
      <MetricCard
        label="Sessions Completed"
        value={data.sessionsCompleted}
      />
    </div>
  );
}
