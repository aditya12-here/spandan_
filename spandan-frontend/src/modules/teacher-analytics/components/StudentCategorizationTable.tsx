import { useMemo } from 'react';
import { Badge } from '@/core/design-system/components/Badge';
import { Skeleton } from '@/core/design-system/components/Skeleton';
import { EmptyState } from '@/core/design-system/components/EmptyState';
import type { StudentCategoryDTO } from '../api/types';
import type { CategoryFilterState } from '../hooks/useAnalyticsFilters';

const BADGE_VARIANT: Record<string, 'success' | 'info' | 'neutral'> = {
  high: 'success',
  medium: 'info',
  low: 'neutral',
};

interface StudentCategorizationTableProps {
  data: StudentCategoryDTO[] | undefined;
  isLoading: boolean;
  isError: boolean;
  filters: CategoryFilterState;
}

export function StudentCategorizationTable({ data, isLoading, isError, filters }: StudentCategorizationTableProps) {
  const filtered = useMemo(() => {
    if (!data) return [];
    return data.filter((s) => {
      if (filters.accuracyCategory !== 'all' && s.accuracyCategory !== filters.accuracyCategory) return false;
      if (filters.participationCategory !== 'all' && s.participationCategory !== filters.participationCategory) return false;
      return true;
    });
  }, [data, filters]);

  if (isLoading) {
    return (
      <div className="rounded-lg border border-border-secondary overflow-hidden">
        <div className="p-4 border-b border-border-secondary bg-surface-secondary">
          <h3 className="text-body-sm font-semibold text-text-primary m-0">Student Categorization</h3>
        </div>
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-lg border border-border-secondary overflow-hidden">
        <div className="p-4 border-b border-border-secondary bg-surface-secondary">
          <h3 className="text-body-sm font-semibold text-text-primary m-0">Student Categorization</h3>
        </div>
        <EmptyState title="Unable to load student data" fillHeight />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="rounded-lg border border-border-secondary overflow-hidden">
        <div className="p-4 border-b border-border-secondary bg-surface-secondary">
          <h3 className="text-body-sm font-semibold text-text-primary m-0">Student Categorization</h3>
        </div>
        <EmptyState title="No students found" fillHeight />
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border-secondary overflow-hidden">
      <div className="p-4 border-b border-border-secondary bg-surface-secondary">
        <h3 className="text-body-sm font-semibold text-text-primary m-0">Student Categorization</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-body-sm" role="table" aria-label="Student categorization">
          <thead>
            <tr className="border-b border-border-secondary bg-surface-secondary">
              <th scope="col" className="text-left p-3 text-text-secondary font-medium">Student</th>
              <th scope="col" className="text-left p-3 text-text-secondary font-medium">Accuracy</th>
              <th scope="col" className="text-left p-3 text-text-secondary font-medium">Participation</th>
              <th scope="col" className="text-left p-3 text-text-secondary font-medium">Accuracy Category</th>
              <th scope="col" className="text-left p-3 text-text-secondary font-medium">Participation Category</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((student) => (
              <tr key={student.studentId} className="border-b border-border-secondary last:border-b-0 hover:bg-surface-secondary/50">
                <td className="p-3 text-text-primary font-medium">{student.fullName}</td>
                <td className="p-3 text-text-primary">{Math.round(student.accuracy)}%</td>
                <td className="p-3 text-text-primary">{Math.round(student.participation)}%</td>
                <td className="p-3">
                  <Badge variant={BADGE_VARIANT[student.accuracyCategory]}>
                    {student.accuracyCategory}
                  </Badge>
                </td>
                <td className="p-3">
                  <Badge variant={BADGE_VARIANT[student.participationCategory]}>
                    {student.participationCategory}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length === 0 && (
        <div className="p-6">
          <EmptyState title="No students match the selected filters" fillHeight />
        </div>
      )}
    </div>
  );
}
