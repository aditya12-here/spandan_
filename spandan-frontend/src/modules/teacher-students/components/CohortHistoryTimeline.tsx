import { parseIsoDate, formatDate } from '@/core/utils/date';
import { Card, CardHeader, CardTitle, CardBody } from '@/core/design-system/components/Card';
import { CardSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import type { CohortEntryDTO } from '../api/types';

interface CohortHistoryTimelineProps {
  data: CohortEntryDTO[] | undefined;
  isLoading: boolean;
  isError: boolean;
}

export function CohortHistoryTimeline({ data, isLoading, isError }: CohortHistoryTimelineProps) {
  if (isLoading) {
    return <CardSkeleton />;
  }

  if (isError) {
    return <ErrorBanner title="Failed to load cohort history." />;
  }

  if (!data || data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Cohort History</CardTitle>
        </CardHeader>
        <CardBody>
          <EmptyState title="No cohort changes recorded." />
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cohort History</CardTitle>
      </CardHeader>
      <CardBody>
        <div className="space-y-4">
          {data.map((entry, index) => {
            const date = parseIsoDate(entry.date);
            return (
              <div key={index} className="flex items-start gap-3">
                <div className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                  entry.action === 'joined' ? 'bg-green-500' : 'bg-red-500'
                }`} />
                <div>
                  <p className="text-sm text-text-primary">
                    {entry.action === 'joined' ? 'Joined' : 'Removed'}
                    {entry.reason ? ` — ${entry.reason}` : ''}
                  </p>
                  {date && (
                    <p className="text-xs text-text-secondary">
                      {formatDate(date, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardBody>
    </Card>
  );
}
