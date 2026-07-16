import { useNavigate } from 'react-router-dom';
import { Badge } from '@/core/design-system/components/Badge';
import { Skeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { DataPagination } from '@/core/design-system/components/Pagination/Pagination';
import type { StudentCategoryDTO } from '@/modules/teacher-analytics/api/types';
import type { FilterState } from './SearchFilterBar';

interface StudentTableProps {
  data: StudentCategoryDTO[] | undefined;
  isLoading: boolean;
  isError: boolean;
  filters: FilterState;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export function StudentTable({
  data,
  isLoading,
  isError,
  filters,
  page,
  pageSize,
  onPageChange,
}: StudentTableProps) {
  const navigate = useNavigate();

  const filtered = (data ?? []).filter((student) => {
    const matchesSearch = !filters.search
      || student.fullName.toLowerCase().includes(filters.search.toLowerCase());
    const matchesAccuracy = filters.accuracyCategory === 'all'
      || student.accuracyCategory === filters.accuracyCategory;
    const matchesParticipation = filters.participationCategory === 'all'
      || student.participationCategory === filters.participationCategory;
    return matchesSearch && matchesAccuracy && matchesParticipation;
  });

  const paginated = filtered.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  if (isError) {
    return <ErrorBanner title="Failed to load students." description="Please try again." />;
  }

  if (!data || data.length === 0) {
    return <EmptyState title="No students in this classroom." />;
  }

  if (filtered.length === 0) {
    return (
      <EmptyState title="No students match your search or filters." />
    );
  }

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full" role="grid">
          <thead>
            <tr>
              <th scope="col" className="text-left py-2 px-3 font-medium text-text-secondary text-sm">Name</th>
              <th scope="col" className="text-left py-2 px-3 font-medium text-text-secondary text-sm">Accuracy</th>
              <th scope="col" className="text-left py-2 px-3 font-medium text-text-secondary text-sm">Participation</th>
              <th scope="col" className="text-left py-2 px-3 font-medium text-text-secondary text-sm">Category</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((student) => (
              <tr
                key={student.studentId}
                onClick={() => navigate(`/teacher/students/${student.studentId}`)}
                className="cursor-pointer hover:bg-surface-secondary transition-colors border-b border-border"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/teacher/students/${student.studentId}`);
                  }
                }}
                role="link"
                aria-label={`View details for ${student.fullName}`}
              >
                <td className="py-3 px-3 font-medium text-text-primary">
                  {student.fullName}
                </td>
                <td className="py-3 px-3 text-text-secondary">
                  {student.accuracy}%
                </td>
                <td className="py-3 px-3 text-text-secondary">
                  {student.participation}%
                </td>
                <td className="py-3 px-3">
                  <div className="flex gap-1.5">
                    <Badge variant={student.accuracyCategory === 'high' ? 'success' : student.accuracyCategory === 'medium' ? 'warning' : 'error'}>
                      {student.accuracyCategory}
                    </Badge>
                    <Badge variant={student.participationCategory === 'high' ? 'success' : student.participationCategory === 'medium' ? 'warning' : 'error'}>
                      {student.participationCategory}
                    </Badge>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <DataPagination
        page={page}
        pageSize={pageSize}
        total={filtered.length}
        onPageChange={onPageChange}
      />
    </div>
  );
}
