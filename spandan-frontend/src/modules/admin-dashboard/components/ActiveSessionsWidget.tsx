import { useNavigate } from 'react-router-dom';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Badge } from '@/core/design-system/components/Badge';
import { CardSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { InlineError } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { useSessionsList } from '@/modules/teacher/api/queries';
import type { SessionDTO } from '@/modules/teacher/api/sessionsService';

export function ActiveSessionsWidget() {
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = useSessionsList({});

  const activeSessions: SessionDTO[] = data?.items?.filter((s) => s.status === 'live') ?? [];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Active Sessions</CardTitle>
        </CardHeader>
        <CardBody>
          <CardSkeleton />
        </CardBody>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Active Sessions</CardTitle>
        </CardHeader>
        <CardBody>
          <InlineError message={error?.message ?? 'Failed to load sessions'} />
          <button
            onClick={() => refetch()}
            className="text-body-sm text-brand-primary hover:underline mt-2 bg-transparent border-none cursor-pointer p-0"
          >
            Retry
          </button>
        </CardBody>
      </Card>
    );
  }

  if (activeSessions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Active Sessions</CardTitle>
        </CardHeader>
        <CardBody>
          <EmptyState title="No active sessions" description="There are no live sessions running right now." />
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Active Sessions</CardTitle>
          <CardDescription>{activeSessions.length} session{activeSessions.length !== 1 ? 's' : ''} currently live</CardDescription>
        </div>
        <Badge variant="success" dot>Live</Badge>
      </CardHeader>
      <CardBody>
        <div className="divide-y divide-border-subtle">
          {activeSessions.map((session) => (
            <div
              key={session.id}
              className="flex items-center justify-between py-3 first:pt-0 last:pb-0 cursor-pointer hover:bg-subtle/50 rounded-sm -mx-1 px-1 transition-colors"
              onClick={() => navigate(`/admin/live-control/${session.id}`)}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/admin/live-control/${session.id}`)}
              tabIndex={0}
              role="button"
              aria-label={`Go to live control for ${session.title}`}
            >
              <div className="flex flex-col gap-0.5">
                <span className="text-body-sm font-medium text-text-primary">{session.title}</span>
                <span className="text-caption text-text-tertiary font-mono">#{session.id.slice(0, 8)}</span>
              </div>
              <Badge variant="live" dot>Live</Badge>
            </div>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}
