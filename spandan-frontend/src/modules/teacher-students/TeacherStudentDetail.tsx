import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/core/design-system/components/Button';
import { Card, CardHeader, CardTitle, CardBody } from '@/core/design-system/components/Card';
import { CardSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { Badge } from '@/core/design-system/components/Badge';
import { useTeacherSession } from '@/core/auth/useTeacherSession';
import { useStudentCategories } from '@/modules/teacher-analytics/api/queries';
import { useStudentDetail, useStudentSummary, useStudentCohortHistory } from './api/queries';
import { StudentSummaryCards } from './components/StudentSummaryCards';
import { CohortHistoryTimeline } from './components/CohortHistoryTimeline';

export function TeacherStudentDetail() {
  const { studentId } = useParams<{ studentId: string }>();
  const navigate = useNavigate();
  const { classroomId } = useTeacherSession();

  const detailQuery = useStudentDetail(studentId);
  const summaryQuery = useStudentSummary(studentId);
  const cohortQuery = useStudentCohortHistory(studentId);
  const categoriesQuery = useStudentCategories(classroomId);

  const categories = categoriesQuery.data?.data;
  const studentCategory = categories?.find((s) => s.studentId === studentId);

  if (detailQuery.isLoading) {
    return (
      <div className="space-y-6">
        <CardSkeleton />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <CardSkeleton />
      </div>
    );
  }

  if (detailQuery.isError) {
    return <ErrorBanner title="Failed to load student details." />;
  }

  if (!studentId) {
    return <EmptyState title="Student not found." />;
  }

  const studentName = detailQuery.data?.fullName ?? studentCategory?.fullName ?? 'Unknown Student';

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/teacher/students')}>
          &larr; Back
        </Button>
        <div>
          <h1 className="text-h3 font-semibold text-text-primary m-0">{studentName}</h1>
          {studentCategory && (
            <div className="flex gap-2 mt-1">
              <Badge variant={studentCategory.accuracyCategory === 'high' ? 'success' : studentCategory.accuracyCategory === 'medium' ? 'warning' : 'error'}>
                {studentCategory.accuracyCategory} accuracy
              </Badge>
              <Badge variant={studentCategory.participationCategory === 'high' ? 'success' : studentCategory.participationCategory === 'medium' ? 'warning' : 'error'}>
                {studentCategory.participationCategory} participation
              </Badge>
            </div>
          )}
        </div>
      </div>

      <StudentSummaryCards
        data={summaryQuery.data}
        isLoading={summaryQuery.isLoading}
        isError={summaryQuery.isError}
      />

      <CohortHistoryTimeline
        data={cohortQuery.data}
        isLoading={cohortQuery.isLoading}
        isError={cohortQuery.isError}
      />

      {detailQuery.data && (
        <Card>
          <CardHeader>
            <CardTitle>Student Information</CardTitle>
          </CardHeader>
          <CardBody>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-text-secondary">Email</dt>
                <dd className="text-text-primary">{detailQuery.data.email}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">Total Sessions</dt>
                <dd className="text-text-primary">{detailQuery.data.totalSessions}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">Joined</dt>
                <dd className="text-text-primary">{detailQuery.data.joinedAt}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">Last Active</dt>
                <dd className="text-text-primary">{detailQuery.data.lastActiveAt ?? '—'}</dd>
              </div>
            </dl>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
