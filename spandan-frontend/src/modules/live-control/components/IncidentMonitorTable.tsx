import { AlertTriangle, ServerCrash, WifiOff, RefreshCw } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardBody } from '@/core/design-system/components/Card';
import { Badge } from '@/core/design-system/components/Badge';
import { CardSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { InlineError } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { InlineEmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { Button } from '@/core/design-system/components/Button';
import { useIncidents } from '../hooks/useIncidents';
import type { IncidentEntry, IncidentType, IncidentSeverity } from '../api/incidentsService';

const incidentIcon = (type: IncidentType) => {
  switch (type) {
    case 'question_delivery_failure': return AlertTriangle;
    case 'websocket_failure': return WifiOff;
    case 'service_failure': return ServerCrash;
    case 'sync_issue': return RefreshCw;
  }
};

const severityBadge = (severity: IncidentSeverity): 'error' | 'warning' | 'info' => {
  switch (severity) {
    case 'critical': return 'error';
    case 'warning': return 'warning';
    case 'info': return 'info';
  }
};

const severityLabel = (severity: IncidentSeverity) => severity.charAt(0).toUpperCase() + severity.slice(1);

const typeLabel = (type: IncidentType): string => {
  switch (type) {
    case 'question_delivery_failure': return 'Question Delivery Failure';
    case 'websocket_failure': return 'WebSocket Failure';
    case 'service_failure': return 'Service Failure';
    case 'sync_issue': return 'Sync Issue';
  }
};

function formatTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(iso).toLocaleDateString();
}

export function IncidentMonitorTable() {
  const { data, isLoading, isError, error, refetch } = useIncidents();

  if (isLoading) {
    return (
      <Card>
        <CardHeader><CardTitle>Incidents</CardTitle></CardHeader>
        <CardBody><CardSkeleton /></CardBody>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardHeader><CardTitle>Incidents</CardTitle></CardHeader>
        <CardBody>
          <InlineError message={error?.message ?? 'Failed to load incidents'} />
          <Button variant="text" onClick={() => refetch()} className="mt-2">Retry</Button>
        </CardBody>
      </Card>
    );
  }

  const incidents = data?.items ?? [];

  if (incidents.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle>Incidents</CardTitle></CardHeader>
        <CardBody>
          <InlineEmptyState title="No recent incidents" description="All services are operating normally." />
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Incidents</CardTitle>
          <CardDescription>{incidents.length} recent incident{incidents.length !== 1 ? 's' : ''}</CardDescription>
        </div>
      </CardHeader>
      <CardBody>
        <div className="divide-y divide-border-subtle">
          {incidents.map((incident) => (
            <IncidentRow key={incident.id} incident={incident} />
          ))}
        </div>
      </CardBody>
    </Card>
  );
}

function IncidentRow({ incident }: { incident: IncidentEntry }) {
  const Icon = incidentIcon(incident.type);

  return (
    <div className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-subtle mt-0.5">
        <Icon className="h-4 w-4 text-text-primary" aria-hidden="true" />
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-body-sm font-medium text-text-primary">{typeLabel(incident.type)}</span>
          <Badge variant={severityBadge(incident.severity)}>{severityLabel(incident.severity)}</Badge>
        </div>
        <p className="text-body-sm text-text-secondary mt-0.5">{incident.message}</p>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-caption text-text-tertiary">{incident.service}</span>
          <span className="text-caption text-text-tertiary">{formatTime(incident.timestamp)}</span>
          {incident.resolvedAt && <Badge variant="success">Resolved</Badge>}
        </div>
      </div>
    </div>
  );
}
