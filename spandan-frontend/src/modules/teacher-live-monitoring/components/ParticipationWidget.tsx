import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Skeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { InlineEmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { useLiveMonitoringStats } from '../hooks/useLiveMonitoringStats';

interface ParticipationWidgetProps {
  sessionId: string;
  quizId: string | null;
}

export function ParticipationWidget({ sessionId, quizId }: ParticipationWidgetProps) {
  const { stats, connection } = useLiveMonitoringStats(sessionId, quizId);

  if (!stats && connection !== 'connected') {
    return (
      <Card aria-busy="true">
        <CardHeader><CardTitle>Participation</CardTitle></CardHeader>
        <CardBody className="p-4"><Skeleton className="h-24 w-full" /></CardBody>
      </Card>
    );
  }

  if (!stats) {
    return (
      <Card>
        <CardBody className="p-4">
          <InlineEmptyState title="No participation data" description="Data appears when a question is live" />
        </CardBody>
      </Card>
    );
  }

  const total = stats.totalStudents;
  const answered = stats.answeredCount;
  const pending = stats.pendingCount;
  const answeredPct = total > 0 ? Math.round((answered / total) * 100) : 0;
  const pendingPct = total > 0 ? Math.round((pending / total) * 100) : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Participation</CardTitle>
        <CardDescription>
          {answered} of {total} students responded
          {connection !== 'connected' && <span className="text-feedback-warning ml-2">(cached)</span>}
        </CardDescription>
      </CardHeader>
      <CardBody className="p-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={20} className="text-feedback-success shrink-0" aria-hidden="true" />
            <div className="flex-1">
              <div className="flex justify-between text-body-sm">
                <span className="text-text-primary">Answered</span>
                <span className="text-text-secondary">{answered} ({answeredPct}%)</span>
              </div>
              <div className="h-2 bg-subtle rounded-full overflow-hidden mt-1">
                <div className="h-full bg-feedback-success rounded-full" style={{ width: `${answeredPct}%` }} />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Clock size={20} className="text-feedback-warning shrink-0" aria-hidden="true" />
            <div className="flex-1">
              <div className="flex justify-between text-body-sm">
                <span className="text-text-primary">Pending</span>
                <span className="text-text-secondary">{pending} ({pendingPct}%)</span>
              </div>
              <div className="h-2 bg-subtle rounded-full overflow-hidden mt-1">
                <div className="h-full bg-feedback-warning rounded-full" style={{ width: `${pendingPct}%` }} />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <XCircle size={20} className="text-text-tertiary shrink-0" aria-hidden="true" />
            <div className="flex-1">
              <div className="flex justify-between text-body-sm">
                <span className="text-text-primary">Not started</span>
                <span className="text-text-secondary">{total - answered - pending}</span>
              </div>
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
