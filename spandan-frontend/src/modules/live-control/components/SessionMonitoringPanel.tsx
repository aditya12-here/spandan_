import { Users, FileQuestion, BarChart3, Wifi, WifiOff, AlertTriangle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardBody } from '@/core/design-system/components/Card';
import { Badge } from '@/core/design-system/components/Badge';
import { CardSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { InlineError } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { InlineEmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { Button } from '@/core/design-system/components/Button';
import { useSessionMonitoring } from '../hooks/useSessionMonitoring';

interface SessionMonitoringPanelProps {
  sessionId: string;
}

const healthIcon = (health: 'healthy' | 'degraded' | 'unstable') => {
  switch (health) {
    case 'healthy': return Wifi;
    case 'degraded': return AlertTriangle;
    case 'unstable': return WifiOff;
  }
};

const healthColor = (health: 'healthy' | 'degraded' | 'unstable') => {
  switch (health) {
    case 'healthy': return 'text-feedback-success';
    case 'degraded': return 'text-feedback-warning';
    case 'unstable': return 'text-feedback-error';
  }
};

const healthLabel = (health: 'healthy' | 'degraded' | 'unstable') => {
  switch (health) {
    case 'healthy': return 'Healthy';
    case 'degraded': return 'Degraded';
    case 'unstable': return 'Unstable';
  }
};

const healthBadgeVariant = (health: 'healthy' | 'degraded' | 'unstable') => {
  switch (health) {
    case 'healthy': return 'success' as const;
    case 'degraded': return 'warning' as const;
    case 'unstable': return 'error' as const;
  }
};

export function SessionMonitoringPanel({ sessionId }: SessionMonitoringPanelProps) {
  const { data, isLoading, isError, error, refetch } = useSessionMonitoring(sessionId);

  if (isLoading) {
    return (
      <Card>
        <CardHeader><CardTitle>Session Monitoring</CardTitle></CardHeader>
        <CardBody><CardSkeleton /></CardBody>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardHeader><CardTitle>Session Monitoring</CardTitle></CardHeader>
        <CardBody>
          <InlineError message={error?.message ?? 'Failed to load monitoring data'} />
          <Button variant="text" onClick={() => refetch()} className="mt-2">Retry</Button>
        </CardBody>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardHeader><CardTitle>Session Monitoring</CardTitle></CardHeader>
        <CardBody>
          <InlineEmptyState title="No monitoring data" description="Monitoring information is not available for this session." />
        </CardBody>
      </Card>
    );
  }

  const Icon = healthIcon(data.connectionHealth);

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Session Monitoring</CardTitle>
          <CardDescription>Operational metrics for this session</CardDescription>
        </div>
        <Badge variant={healthBadgeVariant(data.connectionHealth)} dot>{healthLabel(data.connectionHealth)}</Badge>
      </CardHeader>
      <CardBody>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricBox
            icon={Users}
            label="Connected Students"
            value={`${data.connectedStudents} / ${data.totalStudents}`}
            color="text-feedback-info"
          />
          <MetricBox
            icon={FileQuestion}
            label="Published Questions"
            value={String(data.publishedQuestions)}
            color="text-brand-primary"
          />
          <MetricBox
            icon={BarChart3}
            label="Answered"
            value={`${data.answeredQuestions} / ${data.publishedQuestions}`}
            color="text-feedback-success"
          />
          <MetricBox
            icon={Icon}
            label="Connection Health"
            value={healthLabel(data.connectionHealth)}
            color={healthColor(data.connectionHealth)}
          />
        </div>
        <div className="mt-4">
          <div className="flex items-center justify-between text-body-sm text-text-secondary mb-2">
            <span>Participation Rate</span>
            <span className="font-medium text-text-primary">{data.participationRate}%</span>
          </div>
          <div className="h-2 bg-subtle rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-primary rounded-full transition-all duration-500"
              style={{ width: `${data.participationRate}%` }}
              role="progressbar"
              aria-valuenow={data.participationRate}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Participation rate ${data.participationRate}%`}
            />
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

function MetricBox({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: string; color: string }) {
  return (
    <div className="flex flex-col gap-2 p-4 bg-subtle rounded-lg">
      <div className="flex items-center gap-2">
        <Icon className={`h-4 w-4 ${color}`} aria-hidden="true" />
        <span className="text-caption text-text-secondary">{label}</span>
      </div>
      <span className="text-h3 font-semibold text-text-primary">{value}</span>
    </div>
  );
}
