import { useStudentMetrics } from '@/modules/student/api';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Skeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { InlineError } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { InlineEmptyState } from '@/core/design-system/components/EmptyState/EmptyState';

function StatRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-body-sm text-text-secondary">{label}</span>
      <span className="text-body-sm font-medium text-text-primary">{value}</span>
    </div>
  );
}

export function ParticipationSnapshot() {
  const { data, isLoading, isError, error, refetch } = useStudentMetrics();

  if (isLoading) {
    return (
      <Card aria-busy="true">
        <CardHeader>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3 w-56 mt-1" />
        </CardHeader>
        <CardBody className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-4 w-full" />
          ))}
        </CardBody>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardBody className="p-4">
          <InlineError message={error instanceof Error ? error.message : 'Failed to load participation data'} />
          <button
            onClick={refetch}
            className="text-body-sm text-brand-primary hover:underline mt-2 bg-transparent border-none cursor-pointer p-0"
          >
            Retry
          </button>
        </CardBody>
      </Card>
    );
  }

  if (!data) return null;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Participation Snapshot</CardTitle>
          <CardDescription>Your recent classroom engagement breakdown</CardDescription>
        </div>
      </CardHeader>
      <CardBody>
        <div className="divide-y divide-border-subtle">
          <StatRow label="Accuracy" value={`${Math.round(data.accuracy * 100)}%`} />
          <StatRow label="Participation" value={`${Math.round(data.participation * 100)}%`} />
          <StatRow label="Current Streak" value={`${data.streak} correct`} />
          <StatRow label="Correct Answers" value={data.correctCount} />
          <StatRow label="Incorrect Answers" value={data.incorrectCount} />
          <StatRow label="Not Answered" value={data.notAnsweredCount} />
        </div>
        <div className="mt-4 pt-3 border-t border-border-subtle">
          <InlineEmptyState
            title="Response timing breakdown"
            description="Quick vs late breakdown will appear when available"
          />
        </div>
      </CardBody>
    </Card>
  );
}
