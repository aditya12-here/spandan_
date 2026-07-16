import { useNavigate } from 'react-router-dom';
import { useSessionsList } from '@/modules/teacher/api';
import { parseIsoDate, formatDate } from '@/core/utils/date';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Button } from '@/core/design-system/components/Button';
import { Skeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { InlineError } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { Activity, ArrowRight } from 'lucide-react';

export function ActiveSessionSummary() {
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = useSessionsList({});

  if (isLoading) {
    return (
      <Card aria-busy="true">
        <CardHeader>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3 w-56 mt-1" />
        </CardHeader>
        <CardBody>
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-10 w-44 mt-4" />
        </CardBody>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardBody className="p-4">
          <InlineError message={error instanceof Error ? error.message : 'Failed to load active sessions'} />
          <button
            onClick={() => { refetch(); }}
            className="text-body-sm text-brand-primary hover:underline mt-2 bg-transparent border-none cursor-pointer p-0"
          >
            Retry
          </button>
        </CardBody>
      </Card>
    );
  }

  const activeSession = data?.items?.find((s) => s.status === 'live') ?? null;

  if (!activeSession) {
    return (
      <Card>
        <CardBody className="p-4">
          <EmptyState
            title="No active session"
            description="Start a live session to see it here"
            icon={<Activity size={28} className="text-text-tertiary" />}
            fillHeight={false}
          />
        </CardBody>
      </Card>
    );
  }

  const startedAt = parseIsoDate(activeSession.startsAt);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Activity size={18} className="text-feedback-success" aria-hidden="true" />
          <div>
            <CardTitle>Active Session</CardTitle>
            <CardDescription>{activeSession.title}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardBody>
        <div className="flex flex-col gap-2">
          <p className="text-body-sm text-text-secondary m-0">
            {startedAt ? `Started ${formatDate(startedAt, { hour: '2-digit', minute: '2-digit' })}` : ''}
            {' · '}{activeSession.questionCount} questions
          </p>
          <Button
            className="mt-2 w-fit"
            onClick={() => navigate(`/teacher/live-monitoring/${activeSession.id}`)}
          >
            Go to Live Monitoring
            <ArrowRight size={16} className="ml-1" aria-hidden="true" />
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}
