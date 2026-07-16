import { useState } from 'react';
import { Activity, Users, Clock, Search } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardBody } from '@/core/design-system/components/Card';
import { Badge } from '@/core/design-system/components/Badge';
import { Button } from '@/core/design-system/components/Button';
import { CardSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { InlineError } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { InlineEmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { useActiveSessions } from '../hooks/useActiveSessions';
import type { AdminSessionSummary } from '../api/sessionsService';

interface ActiveSessionsTableProps {
  onSelectSession: (sessionId: string) => void;
  selectedSessionId: string | null;
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function ActiveSessionsTable({ onSelectSession, selectedSessionId }: ActiveSessionsTableProps) {
  const { data, isLoading, isError, error, refetch } = useActiveSessions();
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = (data ?? []).filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.teacherName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.cohortName.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  if (isLoading) {
    return (
      <Card>
        <CardHeader><CardTitle>Active Sessions</CardTitle></CardHeader>
        <CardBody><CardSkeleton /></CardBody>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardHeader><CardTitle>Active Sessions</CardTitle></CardHeader>
        <CardBody>
          <InlineError message={error?.message ?? 'Failed to load sessions'} />
          <Button variant="text" onClick={() => refetch()} className="mt-2">Retry</Button>
        </CardBody>
      </Card>
    );
  }

  if (data?.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle>Active Sessions</CardTitle></CardHeader>
        <CardBody>
          <InlineEmptyState title="No active sessions" description="There are no live sessions running right now." />
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Active Sessions</CardTitle>
          <CardDescription>{data?.length ?? 0} session{(data?.length ?? 0) !== 1 ? 's' : ''} currently live</CardDescription>
        </div>
        <Badge variant="success" dot>Live</Badge>
      </CardHeader>
      <CardBody>
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search by title, teacher, or cohort..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-canvas border border-border-subtle rounded-md text-body-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-border-focus"
            aria-label="Search active sessions"
          />
        </div>
        <div className="overflow-x-auto" role="table" aria-label="Active sessions list">
          <div className="min-w-[600px]">
            <div className="grid grid-cols-[1fr_1fr_1fr_auto_auto] gap-4 px-4 py-2 text-caption font-medium text-text-tertiary uppercase tracking-wide border-b border-border-subtle" role="row">
              <div role="columnheader">Session</div>
              <div role="columnheader">Teacher</div>
              <div role="columnheader">Cohort</div>
              <div role="columnheader">Duration</div>
              <div role="columnheader" className="w-20" />
            </div>
            {filtered.map((session) => (
              <SessionRow
                key={session.id}
                session={session}
                isSelected={session.id === selectedSessionId}
                onSelect={() => onSelectSession(session.id)}
              />
            ))}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

function SessionRow({ session, isSelected, onSelect }: { session: AdminSessionSummary; isSelected: boolean; onSelect: () => void }) {
  return (
    <div
      className={`grid grid-cols-[1fr_1fr_1fr_auto_auto] gap-4 px-4 py-3 items-center border-b border-border-subtle last:border-b-0 transition-colors cursor-pointer ${
        isSelected ? 'bg-brand-primary/5' : 'hover:bg-subtle'
      }`}
      onClick={onSelect}
      onKeyDown={(e) => e.key === 'Enter' && onSelect()}
      tabIndex={0}
      role="button"
      aria-label={`Select session ${session.title}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <Activity className="h-4 w-4 shrink-0 text-feedback-success" aria-hidden="true" />
        <span className="text-body-sm font-medium text-text-primary truncate">{session.title}</span>
      </div>
      <div className="flex items-center gap-2 min-w-0">
        <Users className="h-3.5 w-3.5 shrink-0 text-text-tertiary" aria-hidden="true" />
        <span className="text-body-sm text-text-secondary truncate">{session.teacherName}</span>
      </div>
      <span className="text-body-sm text-text-secondary truncate">{session.cohortName}</span>
      <div className="flex items-center gap-1.5">
        <Clock className="h-3.5 w-3.5 text-text-tertiary" aria-hidden="true" />
        <span className="text-body-sm text-text-secondary">{formatDuration(session.duration)}</span>
      </div>
      <Badge variant={isSelected ? 'success' : 'live'} dot>{isSelected ? 'Selected' : 'Live'}</Badge>
    </div>
  );
}
