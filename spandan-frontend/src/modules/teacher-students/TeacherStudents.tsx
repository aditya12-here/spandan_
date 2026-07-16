import { useState } from 'react';
import { useTeacherSession } from '@/core/auth/useTeacherSession';
import { useStudentRoster } from './api/queries';
import { SearchFilterBar } from './components/SearchFilterBar';
import { StudentTable } from './components/StudentTable';
import type { FilterState } from './components/SearchFilterBar';

const PAGE_SIZE = 20;

export function TeacherStudents() {
  const { classroomId } = useTeacherSession();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    accuracyCategory: 'all',
    participationCategory: 'all',
  });

  const rosterQuery = useStudentRoster(classroomId);

  const handleSearchChange = (search: string) => {
    setFilters((prev) => ({ ...prev, search }));
    setPage(1);
  };

  const handleAccuracyFilterChange = (accuracyCategory: FilterState['accuracyCategory']) => {
    setFilters((prev) => ({ ...prev, accuracyCategory }));
    setPage(1);
  };

  const handleParticipationFilterChange = (participationCategory: FilterState['participationCategory']) => {
    setFilters((prev) => ({ ...prev, participationCategory }));
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h3 font-semibold text-text-primary m-0">Students</h1>
        <p className="text-text-secondary mt-1 text-sm">View and manage students in your classroom.</p>
      </div>

      <SearchFilterBar
        filters={filters}
        onSearchChange={handleSearchChange}
        onAccuracyFilterChange={handleAccuracyFilterChange}
        onParticipationFilterChange={handleParticipationFilterChange}
      />

      <StudentTable
        data={rosterQuery.data}
        isLoading={rosterQuery.isLoading}
        isError={rosterQuery.isError}
        filters={filters}
        page={page}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />
    </div>
  );
}
