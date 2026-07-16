import { ErrorBoundary } from '@/core/layout/app-shell/ErrorBoundary';
import { InlineError } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { useLiveMonitoring } from './hooks/useLiveMonitoring';
import { ConnectionBanner } from './components/ConnectionBanner';
import { LiveMonitoringHeader } from './components/LiveMonitoringHeader';
import { LiveMonitoringEmptyState } from './components/LiveMonitoringEmptyState';
import { AttendanceWidget } from './components/AttendanceWidget';
import { ResponseDistributionWidget } from './components/ResponseDistributionWidget';
import { ParticipationWidget } from './components/ParticipationWidget';
import { LeaderboardWidget } from './components/LeaderboardWidget';
import { QuestionControlBar } from './components/QuestionControlBar';

function LiveMonitoringDashboard({ sessionId }: { sessionId: string }) {
  const quizId = null;

  return (
    <main role="main" aria-label="Live monitoring dashboard" className="p-6 max-w-7xl mx-auto space-y-6">
      <ConnectionBanner />
      <LiveMonitoringHeader sessionId={sessionId} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ErrorBoundary fallback={<InlineError message="Attendance widget failed to load" />}>
          <AttendanceWidget sessionId={sessionId} quizId={quizId} />
        </ErrorBoundary>
        <ErrorBoundary fallback={<InlineError message="Response distribution failed to load" />}>
          <ResponseDistributionWidget sessionId={sessionId} quizId={quizId} />
        </ErrorBoundary>
        <ErrorBoundary fallback={<InlineError message="Participation widget failed to load" />}>
          <ParticipationWidget sessionId={sessionId} quizId={quizId} />
        </ErrorBoundary>
        <ErrorBoundary fallback={<InlineError message="Leaderboard widget failed to load" />}>
          <LeaderboardWidget sessionId={sessionId} quizId={quizId} />
        </ErrorBoundary>
      </div>
      <ErrorBoundary fallback={<InlineError message="Question control failed to load" />}>
        <QuestionControlBar sessionId={sessionId} />
      </ErrorBoundary>
    </main>
  );
}

export function TeacherLiveMonitoring() {
  const { sessionId, isLoading, isError, error } = useLiveMonitoring();

  if (isLoading) return null;

  if (isError) {
    return (
      <main role="main" aria-label="Live monitoring" className="p-6 max-w-7xl mx-auto">
        <InlineError message={error instanceof Error ? error.message : 'Failed to load live session'} />
      </main>
    );
  }

  if (!sessionId) {
    return <LiveMonitoringEmptyState />;
  }

  return <LiveMonitoringDashboard sessionId={sessionId} />;
}

export default TeacherLiveMonitoring;
