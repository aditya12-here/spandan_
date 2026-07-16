import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Badge } from '@/core/design-system/components/Badge';
import { CardSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { InlineError } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { usePlatformHealth } from '../hooks/usePlatformHealth';

const statusVariant = (status: 'UP' | 'DOWN' | 'DEGRADED'): 'success' | 'error' | 'warning' => {
  switch (status) {
    case 'UP': return 'success';
    case 'DOWN': return 'error';
    case 'DEGRADED': return 'warning';
  }
};

export function PlatformHealthWidget() {
  const { data, isLoading, isError, error, refetch } = usePlatformHealth();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Platform Health</CardTitle>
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
          <CardTitle>Platform Health</CardTitle>
        </CardHeader>
        <CardBody>
          <InlineError message={error?.message ?? 'Failed to load health data'} />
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

  if (!data || data.services.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Platform Health</CardTitle>
        </CardHeader>
        <CardBody>
          <EmptyState title="No health data" description="Health information is not available at this time." />
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Platform Health</CardTitle>
          <CardDescription>System-wide service status</CardDescription>
        </div>
        <Badge variant={statusVariant(data.summary)} dot>
          {data.summary}
        </Badge>
      </CardHeader>
      <CardBody>
        <div className="divide-y divide-border-subtle">
          {data.services.map((service) => (
            <div key={service.name} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
              <span className="text-body-sm font-medium text-text-primary">{service.name}</span>
              <div className="flex items-center gap-3">
                <span className="text-caption text-text-tertiary">
                  Updated {formatRelativeTime(service.lastUpdated)}
                </span>
                <Badge variant={statusVariant(service.status)} dot>
                  {service.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}

function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  return `${Math.floor(minutes / 60)}h ago`;
}
