import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Square, ExternalLink } from 'lucide-react';
import { useSessionDetail } from '@/modules/teacher/api';
import { useTypedParams } from '@/core/routing/utils/useTypedParams';
import { Button } from '@/core/design-system/components/Button';
import { Card, CardBody } from '@/core/design-system/components/Card';
import { CardSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { SessionTimeline } from './components/SessionTimeline';
import { useSessionActions } from './hooks/useSessionActions';

export function TeacherSessionDetail() {
  const { sessionId } = useTypedParams<'sessionId'>();
  const navigate = useNavigate();

  const { data: session, isLoading, isError, error, refetch } = useSessionDetail(sessionId);
  const { startSession, endSession, isStarting, isEnding } = useSessionActions();

  const handleStart = async () => {
    if (!sessionId) return;
    try {
      await startSession(sessionId);
    } catch {
    }
  };

  const handleEnd = async () => {
    if (!sessionId) return;
    try {
      await endSession(sessionId);
    } catch {
    }
  };

  if (isError) {
    return (
      <main className="p-6 max-w-3xl mx-auto" role="main" aria-label="Session detail">
        <ErrorBanner
          variant="server"
          title="Failed to load session"
          description={error instanceof Error ? error.message : 'Something went wrong'}
          retry={<Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>}
        />
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="p-6 max-w-3xl mx-auto" role="main" aria-label="Session detail">
        <CardSkeleton />
      </main>
    );
  }

  if (!session) {
    return (
      <main className="p-6 max-w-3xl mx-auto" role="main" aria-label="Session detail">
        <EmptyState
          title="Session not found"
          description="The session you're looking for doesn't exist or has been removed."
          action={<Button variant="outline" onClick={() => navigate('/teacher/sessions')}>Back to sessions</Button>}
          fillHeight
        />
      </main>
    );
  }

  return (
    <main className="p-6 max-w-3xl mx-auto" role="main" aria-label="Session detail">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-body-sm text-text-secondary hover:text-text-primary mb-4 bg-transparent border-none cursor-pointer p-0"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back
      </button>

      <SessionTimeline session={session} />

      <Card padded={false}>
        <CardBody className="p-5 flex items-center gap-3">
          {session.status === 'scheduled' && (
            <Button onClick={handleStart} loading={isStarting}>
              <Play className="h-4 w-4" aria-hidden="true" />
              Start Session
            </Button>
          )}
          {session.status === 'live' && (
            <>
              <Button onClick={handleEnd} variant="danger" loading={isEnding}>
                <Square className="h-4 w-4" aria-hidden="true" />
                End Session
              </Button>
              <Button variant="outline" onClick={() => navigate(`/teacher/live-monitoring/${session.id}`)}>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                View Live Monitoring
              </Button>
            </>
          )}
          {session.status === 'ended' && (
            <Button variant="outline" onClick={() => navigate(`/teacher/sessions`)}>
              Back to Sessions
            </Button>
          )}
        </CardBody>
      </Card>
    </main>
  );
}

export default TeacherSessionDetail;
