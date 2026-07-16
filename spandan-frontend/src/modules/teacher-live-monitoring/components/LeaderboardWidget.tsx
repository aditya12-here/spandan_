import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { TableSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { InlineEmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { Award } from 'lucide-react';
import { useLiveMonitoringLeaderboard } from '../hooks/useLiveMonitoringLeaderboard';

interface LeaderboardWidgetProps {
  sessionId: string;
  quizId: string | null;
}

export function LeaderboardWidget({ sessionId, quizId }: LeaderboardWidgetProps) {
  const { leaderboard, totalParticipants, isLoading, connection } = useLiveMonitoringLeaderboard(sessionId, quizId);

  if (isLoading) {
    return (
      <Card aria-busy="true">
        <CardHeader><CardTitle>Leaderboard</CardTitle></CardHeader>
        <CardBody className="p-4"><TableSkeleton rows={5} cols={3} /></CardBody>
      </Card>
    );
  }

  if (leaderboard.length === 0) {
    return (
      <Card>
        <CardBody className="p-4">
          <InlineEmptyState title="No leaderboard data" description="Rankings appear after the first question" />
        </CardBody>
      </Card>
    );
  }

  const topThree = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Award size={18} className="text-brand-primary" aria-hidden="true" />
          <CardTitle>Leaderboard</CardTitle>
        </div>
        <CardDescription>
          {totalParticipants} participants
          {connection !== 'connected' && <span className="text-feedback-warning ml-2">(cached)</span>}
        </CardDescription>
      </CardHeader>
      <CardBody className="p-4">
        <div className="space-y-3">
          {topThree.map((entry) => (
            <div key={entry.userId} className="flex items-center gap-3">
              <span className="w-6 text-center text-h4 font-bold text-brand-primary">
                {entry.rank === 1 ? '\u{1F947}' : entry.rank === 2 ? '\u{1F948}' : '\u{1F949}'}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-body-sm font-medium text-text-primary truncate">{entry.studentName}</p>
                <p className="text-body-xs text-text-tertiary">{entry.correctCount}/{entry.totalAnswered} correct</p>
              </div>
              <span className="text-body-sm font-semibold text-text-primary">{entry.score}</span>
            </div>
          ))}
          {rest.length > 0 && (
            <>
              <div className="border-t border-border-subtle pt-3" />
              {rest.map((entry) => (
                <div key={entry.userId} className="flex items-center gap-3">
                  <span className="w-6 text-center text-body-sm text-text-tertiary">{entry.rank}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-body-sm text-text-primary truncate">{entry.studentName}</p>
                  </div>
                  <span className="text-body-sm text-text-secondary">{entry.score}</span>
                </div>
              ))}
            </>
          )}
        </div>
      </CardBody>
    </Card>
  );
}
