import { useTeacherSession } from '@/core/auth/useTeacherSession';
import { SessionAnalyticsSummary } from './components/SessionAnalyticsSummary';
import { AccuracyChart } from './components/AccuracyChart';
import { ParticipationChart } from './components/ParticipationChart';
import { AccuracyDistributionChart } from './components/AccuracyDistributionChart';
import { ParticipationDistributionChart } from './components/ParticipationDistributionChart';
import { StudentCategorizationTable } from './components/StudentCategorizationTable';
import { TrendChart } from './components/TrendChart';
import { CohortHistoryCard } from './components/CohortHistoryCard';
import { CategoryFilterBar } from './components/CategoryFilterBar';
import { useAnalyticsFilters } from './hooks/useAnalyticsFilters';
import {
  useClassroomAnalytics,
  useStudentCategories,
  useDistribution,
  useTrends,
  useCohortHistory,
} from './api/queries';

export function TeacherAnalytics() {
  const { classroomId } = useTeacherSession();
  const { filters, updateFilter } = useAnalyticsFilters();

  const classroomQuery = useClassroomAnalytics(classroomId);
  const studentsQuery = useStudentCategories(classroomId);
  const distributionQuery = useDistribution(classroomId);
  const trendsQuery = useTrends(classroomId);
  const cohortQuery = useCohortHistory(classroomId);

  const isLoading = classroomQuery.isLoading;
  const isError = classroomQuery.isError;

  return (
    <div className="space-y-6">
      <SessionAnalyticsSummary
        data={classroomQuery.data}
        isLoading={isLoading}
        isError={isError}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AccuracyChart
          data={classroomQuery.data}
          isLoading={isLoading}
          isError={isError}
        />
        <ParticipationChart
          data={classroomQuery.data}
          isLoading={isLoading}
          isError={isError}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AccuracyDistributionChart
          data={distributionQuery.data}
          isLoading={distributionQuery.isLoading}
          isError={distributionQuery.isError}
        />
        <ParticipationDistributionChart
          data={distributionQuery.data}
          isLoading={distributionQuery.isLoading}
          isError={distributionQuery.isError}
        />
      </div>

      <TrendChart
        data={trendsQuery.data}
        isLoading={trendsQuery.isLoading}
        isError={trendsQuery.isError}
      />

      <CohortHistoryCard
        data={cohortQuery.data}
        isLoading={cohortQuery.isLoading}
        isError={cohortQuery.isError}
      />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-h4 font-semibold text-text-primary m-0">Student Details</h2>
          <CategoryFilterBar filters={filters} onFilterChange={updateFilter} />
        </div>
        <StudentCategorizationTable
          data={studentsQuery.data}
          isLoading={studentsQuery.isLoading}
          isError={studentsQuery.isError}
          filters={filters}
        />
      </div>
    </div>
  );
}
