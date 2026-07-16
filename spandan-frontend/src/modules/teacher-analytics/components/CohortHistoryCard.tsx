import { UserPlus, UserMinus } from 'lucide-react';
import { Card, CardBody, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Skeleton } from '@/core/design-system/components/Skeleton';
import { EmptyState } from '@/core/design-system/components/EmptyState';
import type { CohortHistoryDTO } from '../api/types';

interface CohortHistoryCardProps {
  data: CohortHistoryDTO | undefined;
  isLoading: boolean;
  isError: boolean;
}

export function CohortHistoryCard({ data, isLoading, isError }: CohortHistoryCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader><CardTitle>Cohort Changes</CardTitle></CardHeader>
        <CardBody><Skeleton className="h-20 w-full" /></CardBody>
      </Card>
    );
  }

  if (isError || !data) {
    return (
      <Card>
        <CardHeader><CardTitle>Cohort Changes</CardTitle></CardHeader>
        <CardBody><EmptyState title="No cohort data available" fillHeight /></CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cohort Changes</CardTitle>
      </CardHeader>
      <CardBody>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-feedback-success" aria-hidden="true" />
            <div>
              <p className="text-h3 font-semibold text-text-primary m-0">{data.joined}</p>
              <p className="text-caption text-text-secondary m-0">Joined</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <UserMinus className="h-5 w-5 text-feedback-warning" aria-hidden="true" />
            <div>
              <p className="text-h3 font-semibold text-text-primary m-0">{data.removed}</p>
              <p className="text-caption text-text-secondary m-0">Removed</p>
            </div>
          </div>
          <div className="ml-auto">
            <p className="text-caption text-text-tertiary m-0">Period: {data.period}</p>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
