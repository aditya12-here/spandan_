import { Clock, UserCheck, FileText, AlertTriangle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardBody } from '@/core/design-system/components/Card';
import { Badge } from '@/core/design-system/components/Badge';
import { CardSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { InlineError } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { InlineEmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { Button } from '@/core/design-system/components/Button';
import { useAuditLog } from '../hooks/useAuditLog';
import type { AuditLogEntry, AuditAction } from '../api/auditService';

const actionIcon = (action: AuditAction) => {
  switch (action) {
    case 'session_created': return Clock;
    case 'session_terminated': return AlertTriangle;
    case 'admin_action': return UserCheck;
    case 'question_published': return FileText;
  }
};

const actionLabel = (action: AuditAction): string => {
  switch (action) {
    case 'session_created': return 'Session Created';
    case 'session_terminated': return 'Session Terminated';
    case 'admin_action': return 'Admin Action';
    case 'question_published': return 'Question Published';
  }
};

const actionBadgeVariant = (action: AuditAction): 'info' | 'error' | 'neutral' | 'success' => {
  switch (action) {
    case 'session_created': return 'info';
    case 'session_terminated': return 'error';
    case 'admin_action': return 'neutral';
    case 'question_published': return 'success';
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

export function AuditLogTable() {
  const { data, isLoading, isError, error, refetch } = useAuditLog();

  if (isLoading) {
    return (
      <Card>
        <CardHeader><CardTitle>Audit Log</CardTitle></CardHeader>
        <CardBody><CardSkeleton /></CardBody>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardHeader><CardTitle>Audit Log</CardTitle></CardHeader>
        <CardBody>
          <InlineError message={error?.message ?? 'Failed to load audit log'} />
          <Button variant="text" onClick={() => refetch()} className="mt-2">Retry</Button>
        </CardBody>
      </Card>
    );
  }

  const entries = data?.items ?? [];

  if (entries.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle>Audit Log</CardTitle></CardHeader>
        <CardBody>
          <InlineEmptyState title="No audit entries" description="Admin actions will appear here." />
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Audit Log</CardTitle>
          <CardDescription>Recent admin and system actions</CardDescription>
        </div>
      </CardHeader>
      <CardBody>
        <div className="divide-y divide-border-subtle">
          {entries.map((entry) => (
            <AuditRow key={entry.id} entry={entry} />
          ))}
        </div>
      </CardBody>
    </Card>
  );
}

function AuditRow({ entry }: { entry: AuditLogEntry }) {
  const Icon = actionIcon(entry.action);

  return (
    <div className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-subtle mt-0.5">
        <Icon className="h-4 w-4 text-text-primary" aria-hidden="true" />
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <Badge variant={actionBadgeVariant(entry.action)}>{actionLabel(entry.action)}</Badge>
          <span className="text-caption text-text-tertiary">{formatTime(entry.timestamp)}</span>
        </div>
        <p className="text-body-sm text-text-secondary mt-1">{entry.detail}</p>
        <span className="text-caption text-text-tertiary">by {entry.actorName}</span>
      </div>
    </div>
  );
}
